import express from 'express'
import { addBlog, addComment, deleteBlogById, getAllBLogs, getBlogById, getBlogComments, togglePublish, generateContent } from '../controllers/blogController.js'
import upload from '../middlewares/multer.js'
import auth from '../middlewares/auth.js'

const blogRouter = express.Router()

blogRouter.post("/add",upload.single('image'),auth,addBlog)
blogRouter.get("/all",getAllBLogs)
blogRouter.get("/:blogId",getBlogById)
blogRouter.post("/delete",auth,deleteBlogById)
blogRouter.post("/toggle-publish",auth,togglePublish)
blogRouter.post("/add-comment",addComment)
blogRouter.post("/comments",getBlogComments)
blogRouter.post("/generate",auth,generateContent)

export default blogRouter