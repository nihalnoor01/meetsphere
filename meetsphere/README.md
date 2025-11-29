# MeetSphere

MeetSphere is a production-ready video conferencing application built with the MERN stack (MongoDB, Express, React, Node.js), WebRTC, and Socket.io.

## Features

- **Real-time Video/Audio**: High-quality peer-to-peer streaming using WebRTC.
- **Screen Sharing**: Share your screen with other participants.
- **Chat**: Real-time text messaging within meetings.
- **Authentication**: Secure JWT-based signup and login.
- **Meeting Management**: Create and join meetings via Room IDs.
- **Lobby**: Preview audio/video before joining.
- **Recording**: Upload meeting recordings (MVP implementation).

## Tech Stack

- **Frontend**: React, Vite, TypeScript, TailwindCSS, simple-peer, socket.io-client
- **Backend**: Node.js, Express, TypeScript, Socket.io, Mongoose, Multer
- **Database**: MongoDB
- **DevOps**: Docker, Docker Compose, Nginx (Reverse Proxy & SSL)

## Prerequisites

- Docker and Docker Compose installed on your machine.
- Node.js (optional, for local development).

## Getting Started

1.  **Clone the repository** (if you haven't already).

2.  **Start the application**:
    Navigate to the project root (`meetsphere`) and run:
    ```bash
    docker-compose up --build
    ```

3.  **Access the App**:
    Open your browser and go to:
    - **Frontend**: [https://localhost](https://localhost)
    - **Backend API**: [https://localhost/api](https://localhost/api)

    *Note: You will see a security warning because we are using self-signed certificates for localhost. Please accept/proceed to access the app.*

## Development

- **Frontend**: Located in `frontend/`. Run `npm run dev` for local dev server.
- **Backend**: Located in `backend/`. Run `npm run dev` for local dev server.

## License

ISC
