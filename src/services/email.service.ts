import axios from "axios";

export async function sendEmail(to: string, subject: string, html: string) {
  return axios.post(
    "https://techhive-backend-zmq5.onrender.com/api/send/email",
    {
      to,
      subject,
      html
    }
  )
}
