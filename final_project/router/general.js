const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const BOOKS_API_URL = "http://localhost:5000";

const fetchBookData = async (path, description) => {
    try{
        const response = await axios.get(`${BOOKS_API_URL}${path}`);
        console.log(response.data);
        return response.data;
    }catch(error){
        console.error(`Failed to retrieve ${description}:`, error.message);
        throw error;
    }
};

const getAllBooks = () => fetchBookData("/", "all books");
const getBooksByAuthor = author => fetchBookData(`/author/${encodeURIComponent(author)}`, `books by author "${author}"`);
const getBooksByTitle = title => fetchBookData(`/title/${encodeURIComponent(title)}`, `books with title "${title}"`);
const getBookByISBN = isbn => fetchBookData(`/isbn/${encodeURIComponent(isbn)}`, `book with ISBN "${isbn}"`);


public_users.post("/register", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;
    if(username && password){
        if(!isValid(username)){
            users.push({"username":username,"password":password});
            return res.status(200).json({message: "User successfully registered. Now you can login"});
        }else{
            return res.status(400).json({message: "User already exists!"});
        }
    }else{
        return res.status(400).json({message: "Username and password are required!"});
    }
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
    res.send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
      const isbn = req.params.isbn;
      const book = books[isbn];
      if(book){
          res.send(JSON.stringify(book, null, 4));
      }else{
          res.status(404).send("Book not found");
      }

 });
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
    const author = req.params.author;
    let found = Object.values(books).filter(book => book.author == author);
    if(found.length > 0){
        res.send(JSON.stringify(found, null, 4));
    }else{
        res.status(404).send("Book not found");
    }

});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  let found = Object.values(books).filter(book => book.title == title);
  if(found.length > 0){
      res.send(JSON.stringify(found, null, 4));
  }else{
      res.status(404).send("Book not found");
  }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if(book && book.reviews){
      res.send(JSON.stringify(book.reviews, null, 4));
  }else{
      res.status(404).send("Book or reviews not found");
  }
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
module.exports.getBookByISBN = getBookByISBN;
