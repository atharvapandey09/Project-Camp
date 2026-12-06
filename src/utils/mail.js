import mailgen from "mailgen";
import nodemailer from "nodemailer";

export const sendEmail = async (options) => {
  // Create a new instance of Mailgen with the desired theme and product information
  // which will be used to generate the email content.

  const mailGenerator = new mailgen({
    theme: "default",
    product: {
      name: "Project Camp",
      link: "https://project-camp.com",
    },
  });

  const emailText = mailGenerator.generatePlaintext(options.mailgenContent);
  const emailHTML = mailGenerator.generate(options.mailgenContent);

  // Send the email using your preferred email service (e.g., nodemailer, SendGrid, etc.)

  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: process.env.MAILTRAP_SMTP_PORT,
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASS,
    },
  });
  // Send the email using the transporter and the generated email content

  const mail = {
    from: "Project Camp <no-reply@project-camp.com>", //set the sender's email address
    to: options.email, //set the recipient's email address
    subject: options.subject, //set the email subject
    text: emailText, //set the plain text version of the email
    html: emailHTML, //set the HTML version of the email
  };

  try {
    await transporter.sendMail(mail); //send the email using the transporter and the mail object
  } catch (error) {
    console.error("Enter valid mailtrap credentials in .env file"); //log an error message if the mailtrap credentials are invalid
    console.error("Error sending email:", error); //log any errors that occur while sending the email
  }
};

export const emailVerificationtemplate = (username, verificationLink) => {
  return {
    body: {
      name: username,
      intro:
        "Welcome to Project Camp! We're very excited to have you on board.",
      action: {
        instructions: "To get started with Project Camp, please click here:",
        button: {
          color: "#22BC66", // Optional action button color
          text: "Verify your email",
          link: verificationLink,
        },
      },
      outro:
        "Need help, or have questions? Just reply to this email, we'd love to help.",
    },
  };
};

export const passwordResetTemplate = (username, verificationLink) => {
  return {body : {
    name: username,
    intro:
      "You have requested to reset your password. Please click the button below to reset your password.",
    action: {
      instructions: "To reset your password, please click here:",
      button: {
        color: "#22BC66", // Optional action button color
        text: "Reset your password",
        link: verificationLink,
      },
    },
    outro:
      "Need help, or have questions? Just reply to this email, we'd love to help.",
  }
}
}

