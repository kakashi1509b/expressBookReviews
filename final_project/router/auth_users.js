const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
  return users.some(user => user.username === username);
}

const authenticatedUser = (username,password)=>{ //returns boolean
  return users.some(user => user.username === username && user.password === password);
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  const { username, password } = req.body;
  if(!username || !password){
    return res.status(400).json({message: "Username and password are required"});
  }
  if(!authenticatedUser(username, password)){
    return res.status(401).json({message: "Invalid username or password"});
  }
  const accessToken = jwt.sign({username}, "fingerprint_customer", {expiresIn: "1h"});
  req.session.authorization = {accessToken, username};
  return res.status(200).send("User successfully logged in");
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  const review = req.body.review;
  if(!book){
    return res.status(404).json({message: "Book not found"});
  }
  if(typeof review !== "string" || !review.trim()){
    return res.status(400).json({message: "Review is required"});
  }
  book.reviews[req.user.username] = review;
  return res.status(200).json({
    message: "Review added/updated successfully",
    reviews: book.reviews
  });
});

regd_users.delete("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if(!book){
    return res.status(404).json({message: "Book not found"});
  }
  const username = req.user.username;
  if(!Object.prototype.hasOwnProperty.call(book.reviews, username)){
    return res.status(404).json({message: "Review not found"});
  }
  delete book.reviews[username];
  return res.status(200).json({
    message: "Review deleted successfully",
    reviews: book.reviews
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
