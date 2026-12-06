// Boiler plate code

class ApiError extends Error {
  constructor(
    statusCode,
    message = "Something went wrong",
    errors = [],
    stack = "",
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.data = null;
    this.message = message;
    this.success = false;
    if(stack) {
        this.stack = stack;
  }else{
    Error.captureStackTrace(this, this.constructor);
  }
}
}

export { ApiError };

// this is a custom error class that extends the built-in Error class in JavaScript.
//  It is used to represent API errors in a structured way. The constructor takes several parameters:

// we have predictable success and error responses. 
// The ApiError class is used to create error objects that can be thrown when an API request fails.
//  It allows you to specify the HTTP status code, an error message, an array of additional errors, and a stack trace. 
// This helps in providing consistent error responses to clients
//  and makes it easier to handle errors in a structured manner.