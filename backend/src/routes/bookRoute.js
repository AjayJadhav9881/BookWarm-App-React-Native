import express, { json } from 'express';
import Book from "../models/Book.js";
import cloudinary from './../lib/cloudinary.js';
import { protectRoute } from '../middleware/auth.middleware.js';

const router = express.Router();

// create a book
router.post('/' , protectRoute , async(req,res) =>{
    try {
        console.log('Hitting the api')
        const { title , caption , image , rating } = req.body;
        console.log('title',title);
        console.log('caption',caption);

        if(!title || !caption || !image || !rating){
            return res.status(400).json({message : 'Please provide all required fields'})
        }

        if(!image){
            return res.status(400).json({message : 'please add the image'})
        }

        // first store the image on cloud platform that is cloudinary ( Upload the image to the cloudinary)
        const uploadResponse = await cloudinary.uploader.upload(image);
        const imageUrl = uploadResponse.secure_url;                 // gives us a path

        // create a book payload and save into the db

        const newBook = new Book({
            title,
            caption,
            image : imageUrl,
            rating,
            user : req.user._id,            // now we can get the current user from protectRoute
        })

        // savend book in db
        await newBook.save();

        res.status(201).json(newBook);

    } catch (error) {
        console.log('error creating the book' , error);
        res.status(500).json({message : 'Internal server error'});
    }
})


// get the recommended books from the logged in user

router.get('/user' , protectRoute , async(req,res) => {
    try {
        
        const books = await Book.find({user : req.user_id }).sort({createdAt : -1});
        res.json(books);

    } catch (error) {
        console.log('error getting the books belongs to the user' , error);
        res.status(500).json({message : 'Internal server error'});
    }
})


// Paginate infinite loading
router.get('/' , protectRoute , async(req,res) =>{

    // for frontend we use this
    // const response = await fetch("http://localhost:3000/api/books?page=1&limit=5");  (This type api call from frontend we)

    try {

        const page = req.query.page || 1;
        const limit = req.query.limit || 5;
        const skip = (page - 1) * limit;

        const books = await Book.find()
        .sort({ createdAt : -1 })       // fetch all books & sort descending wise
        .skip(skip)
        .limit(limit)
        .populate("user" , "username profileImage");        // get from user last field in User model


        const totalBooks = await Book.countDocuments();         // count all the books 

        res.send({
            books,
            currentPage : page,
            totalBooks,
            totalPages : Math.ceil(totalBooks / limit)
        })
        
    } catch (error) {
        console.error('error fetching the all books' , error);
        res.status(500).json({message : 'Internal server error'});
    }
})


// delete the book 

router.delete('/:id' , protectRoute , async(req,res) =>{

    try {
        
        const book = await Book.findById(req.params.id);
        if(!book)
        {
            return res.status(404).json({message : 'Book not found'});
        }

        // check if the user is the creator of the book and only belongs to book can delete by the user.

        if(book.user.toString() !== req.user._id.toString())
        {
            return res.status(401).json({message : 'Unauthorized'})
        }

        
        // url of the cloudinary save the url
        // https://res.cloudinary.com/delrm4uto/image/upload/v1741568369/qyup64bbdnbjbd.png

        // delete image from also cloudinary
        if(book.image && book.image.includes("cloudinary")){
            
            try {
                const publicId = book.image.split('/').pop().split(".")[0];
                await cloudinary.uploader.destroy(publicId);

            } catch (deleteError) {
                console.log('error deleting the image from the cloudinary' , deleteError);
            }

        }

        // delete the book from db now
        await book.deleteOne();

        res.json({message : 'Book deleted successfully'});

    } catch (error) {
        console.log('error deleting the book', error)
        res.status(500).json({message : 'internal server error'});
    }
})


export default router;