import fs from 'fs'
import imagekit from '../configs/imageKit.js'
import Blog from '../models/blog.js'
import Comment from '../models/comment.js'
import { log } from 'console'
import main from '../configs/gemini.js'

export const addBlog = async(req,res)=>{
    try{
        const{title,subTitle,description,category,isPublished} = JSON.parse(req.body.blog)
        const imageFile = req.file

        if(!title || !subTitle || !description || !category || !isPublished || !imageFile){
            return res.json({success:false,message:"All fields are required"})
        }
        const fileBuffer = fs.readFileSync(imageFile.path)
        //upload image on imagekit
        const response = await imagekit.upload({
            file : fileBuffer,
            fileName: imageFile.originalname,
            folder: "/blogs"
        })
        console.log(response)
        //optimize through imgkit
        // const optimizedImageurl = imagekit.url({
        //     path : response.path,
        //     transformation:[
        //         {quality: 'auto'},
        //         {format: 'webp'},
        //         {width: '1280'}
        //     ]
        // })
        // console.log(optimizedImageurl)
        const image = response.url

        await Blog.create({title,subTitle,description,category,image,isPublished})

        res.json({success:true,message:"Blog added"})

    }catch(error){
        res.json({success:false,message:error.message})
    }
}

export const getAllBLogs = async(req,res)=>{
    try {
        const blogs = await Blog.find({isPublished: true})
        res.json({success:true,blogs})
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}

export const getBlogById = async(req,res)=>{
    try {
        const {blogId} = req.params
        const blog = await Blog.findById(blogId)
        if(!blog){
            return res.json({success:false,message:"blog not found"})
        }
        res.json({success:true,blog})
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}

export const deleteBlogById = async(req,res)=>{
    try {
        const {id} = req.body
        await Blog.findByIdAndDelete(id)

        //delete all comments associated with this blog
        await Comment.deleteMany({blog:id})

        res.json({success:true,message:"blog is deeted"})
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}

export const togglePublish = async(req,res)=>{
    try {
        const {id} = req.body
        const blog = await Blog.findById(id)
        blog.isPublished = !blog.isPublished
        await blog.save()
        res.json({success:true,message:"updated"})
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}

export const addComment = async(req,res)=>{
    try {
        const {blogId,name,content} = req.body
        await Comment.create({blog:blogId,name,content})
        res.json({success:true,message:"comment added for review"})
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}

export const getBlogComments = async(req,res)=>{
    try {
        const{blogId} = req.body 
        const comments = await Comment.find({blog:blogId,isApproved:true}).sort({createdAt: -1})
        res.json({success:true,comments})
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}

export const generateContent = async(req,res) =>{
    try {
        const {prompt} = req.body
        const content = await main(prompt + 'Generate a blog content for this topic in simple text format')
        res.json({success:true,content})
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}