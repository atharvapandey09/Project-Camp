import dotenv from "dotenv";
import app from "./app.js"
import connectDB from "./db/connection.js"


dotenv.config({
    path: "./.env", // Load environment variables from .env file & . means root directory
});

// let apiKey = process.env.OPENAI_API_KEY;
// console.log("Starting!");
// console.log("API Key:", apiKey);


const port = process.env.PORT || 3000




connectDB()
.then(() => { // if connection is successful, then start the server
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    })
})
.catch((err) => { // if connection fails, then log the error and exit the process
    console.error("Error connecting to MongoDB:", err);
    process.exit(1); // Exit the process with an error code
})