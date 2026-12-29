<div align="center">

# 💬 LiveTalk

**Real-time chat rooms with Super Chats, built on Spring Boot microservices**

![Spring Boot](https://img.shields.io/badge/Spring%20Boot-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-FF6600?logo=rabbitmq&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?logo=stripe&logoColor=white)

[Screenshots](#-screenshots) · [Features](#-features) · [Architecture](#-architecture) · [Getting started](#-getting-started)

</div>

LiveTalk is a room-based chat platform for **streamers**, **teachers** and **communities**. Create a room, share the link and talk in real time. Viewers can highlight a message with a paid Super Chat.

<!-- Add your demo video here: [![Watch the demo](thumbnail.png)](video-link) -->

## 📸 Screenshots

| Sign in | Sign up |
|:---:|:---:|
| ![Sign in page](Frontend/desktop-1-signin.png) | ![Sign up page](Frontend/desktop-2-signup.png) |
| **Home** | **Chat room** |
| ![Home page with create and join room forms](Frontend/desktop-3-home.png) | ![Chat room with online users, messages and Super Chats](Frontend/desktop-4-room.png) |

## 🚀 Features

- 🔐 **Accounts:** sign up and sign in
- 💬 **Real-time messaging:** WebSocket, STOMP and RabbitMQ
- 🏠 **Rooms:** create one or join by ID or link
- 👍 **Message likes:** the most liked messages are pinned at the top
- 💸 **Super Chat:** paid highlights through Stripe
- 🛡️ **Moderation:** room creators can kick, ban and unban users

## 🏗 Architecture

```mermaid
flowchart LR
  UI[React app] -- REST --> GW[API gateway]
  UI <-- WebSocket / STOMP --> CHAT[chat-service]
  CHAT <--> MQ[(RabbitMQ)]
  GW --> S[user, room, moderation,<br/>notification, payment services]
  S --> STRIPE[Stripe]
```

| Service | Responsibility |
|---|---|
| `Eureka-service` | Service discovery |
| `gateway-service` | Routes requests to services |
| `user-service` | User data and login |
| `room-service` | Creating and joining rooms |
| `chat-service` | WebSocket chat |
| `moderation-service` | Kick, ban and unban |
| `notification-service` | High-priority messages |
| `payment-service` | Stripe Super Chats |

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, SockJS, STOMP.js |
| Backend | Spring Boot, Spring Cloud Gateway, Eureka, WebSocket |
| Messaging | RabbitMQ |
| Databases | PostgreSQL, MongoDB |
| Payments | Stripe |
| Build | Maven, npm |

## 📦 Getting started

**You need:** a JDK, Maven, Node.js (LTS), PostgreSQL, MongoDB, RabbitMQ and a Stripe account.

### 1. Clone

```bash
git clone https://github.com/your-username/LiveTalk.git
cd LiveTalk
```

### 2. Start the backend

Set your database, RabbitMQ and Stripe settings in each service’s configuration. Start `Eureka-service` first, then the other services and the gateway, each in its own terminal:

```bash
cd Eureka-service
mvn spring-boot:run
```

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

In `frontend/.env`, point `API_TARGET` to the gateway and `WS_TARGET` to the chat service. Then open http://localhost:5173.

## 🏷 Versioning

Releases are versioned manually in the `v1.0.0` format.

## 🤝 Contributing

Issues and pull requests are welcome.
