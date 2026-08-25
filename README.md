# 🔐 CryptoChat Learning Platform

CryptoChat is an interactive, component-based educational cryptography platform designed to help students and beginners understand cryptographic concepts through **interactive lessons, algorithm simulations, challenges, and real-time communication**.

The platform combines theoretical learning with hands-on experimentation, allowing users to explore how cryptographic algorithms work in an interactive environment.

---

## 👨‍💻 Contributors

| Name                   | Institution                          | Role              |
| ---------------------- | ------------------------------------ | ----------------- |
| **Irfan Ferdous Siam** | Green University of Bangladesh (GUB) | Student Developer |
| **Robin Hossain**      | Green University of Bangladesh (GUB) | Student Developer |

> 🎓 Both contributors are students of the **Department of Computer Science and Engineering (CSE), Green University of Bangladesh (GUB)**.

---

## 🎯 Project Objectives

CryptoChat was developed to:

* Make cryptography easier to understand for beginners.
* Provide interactive simulations of cryptographic algorithms.
* Connect theoretical concepts with practical experimentation.
* Provide a structured environment for learning cryptography.
* Allow authenticated users to communicate through real-time chat.
* Provide challenges to test users' understanding.
* Allow users to save and track their learning progress.

---

## ✨ Features

### 📚 Interactive Learning

Explore cryptographic concepts through structured lessons and educational materials.

### ⚙️ Algorithm Simulations

Experiment with different cryptographic algorithms by providing input and observing the resulting output.

### 🧪 Practical Experimentation

Learn by interacting with algorithms instead of only reading theoretical descriptions.

### 💬 Real-Time Chat

Authenticated users can communicate through a Messenger-style real-time chat system powered by **Cloud Firestore**.

### 🏆 Challenges

Users can test their understanding through cryptography-related challenges.

### 📊 Saved Progress

Authenticated users can save their learning progress and continue learning later.

### 🔑 Authentication

Firebase Authentication supports:

* Email/Password Authentication
* Google Authentication

### 🌐 Public Access

The following sections are publicly accessible:

* Home
* Learn
* Algorithm Simulations

Authentication is required for:

* Real-time Chat
* Challenges
* Saved Progress

---

# 🏗️ Project Architecture

CryptoChat follows a **component-based architecture** that separates the user interface, algorithm execution, configuration, cryptographic calculations, and Firebase services.

```text
CryptoChat
│
├── app/
│   └── algorithm/
│       └── <algorithm>/
│           ├── page.js
│           ├── engine.js
│           └── config.js
│
├── components/
│   ├── algorithm/
│   │   └── AlgorithmSimulator.jsx
│   │
│   └── chat/
│       └── ...
│
├── lib/
│   ├── crypto/
│   │   └── ...
│   │
│   └── firebase.js
│
├── public/
│
├── SETUP.md
├── package.json
└── README.md
```

---

# 📂 Main Components

## `app/algorithm/<algorithm>/`

Contains the route, execution logic, and configuration for each cryptographic algorithm.

### `page.js`

Contains the UI for the algorithm-specific route.

Example:

```text
app/algorithm/caesar/page.js
```

### `engine.js`

Acts as the execution boundary for the specific cryptographic algorithm.

It connects the simulator interface with the underlying cryptographic calculations.

### `config.js`

Contains algorithm-specific lesson metadata and configuration.

Keeping configuration separate from implementation makes the application easier to maintain and extend.

---

## `components/algorithm/`

Contains reusable components used by the algorithm simulation interfaces.

```text
components/
└── algorithm/
    └── AlgorithmSimulator.jsx
```

### `AlgorithmSimulator.jsx`

Provides a reusable simulation shell that can be shared across multiple cryptographic algorithms.

---

## `lib/crypto/`

Contains the core cryptographic calculations implemented using pure JavaScript.

The goal is to keep the cryptographic logic:

* Independent from the UI
* Reusable
* Testable
* Easy to maintain

---

## `components/chat/`

Contains the components responsible for the real-time chat interface.

The chat system uses **Cloud Firestore** to synchronize messages between authenticated users.

---

## `lib/firebase.js`

The project uses a centralized Firebase configuration.

`lib/firebase.js` is the **only Firebase initialization file** in the application.

This prevents Firebase from being initialized separately across different parts of the application.

---

# 🔐 Authentication & Access Control

CryptoChat uses **Firebase Authentication** for user authentication.

Supported authentication methods:

* Email/Password
* Google Authentication

### Public Users

Unauthenticated users can access:

```text
Home
Learn
Algorithm Simulations
```

### Authenticated Users

Logged-in users can additionally access:

```text
Real-Time Chat
Challenges
Saved Progress
```

### Access Model

```text
                    CryptoChat
                        │
          ┌─────────────┴─────────────┐
          │                           │
        Public                   Authenticated
          │                           │
    ┌─────┴─────┐             ┌───────┴─────────┐
    │           │             │        │        │
   Home       Learn          Chat   Challenges Progress
    │
    └── Algorithm Simulations
```

---

# 🧩 Component-Based Design

The platform uses reusable components so that different algorithms can share a common simulation interface.

```text
Algorithm A ──┐
Algorithm B ──┤
Algorithm C ──┼──> AlgorithmSimulator
Algorithm D ──┘
```

Each algorithm can maintain its own:

* Configuration
* Execution logic
* Learning content

while using reusable UI components.

This makes the application easier to:

* Maintain
* Extend
* Test
* Debug
* Scale

---

# 🛠️ Technology Stack

| Technology                  | Purpose                         |
| --------------------------- | ------------------------------- |
| **Next.js 16**              | Web application framework       |
| **JavaScript**              | Application and algorithm logic |
| **React**                   | Component-based UI              |
| **Firebase Authentication** | User authentication             |
| **Cloud Firestore**         | Real-time database and chat     |
| **Git**                     | Version control                 |
| **GitHub**                  | Source code hosting             |

---

# 🚀 Getting Started

## Prerequisites

Make sure you have installed:

* Node.js
* npm
* Git
* A Firebase account

---

## 1. Clone the Repository

```bash
git clone <repository-url>
```

Then navigate into the project:

```bash
cd CryptoChat
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Configure Firebase

Create a Firebase project and configure the following services:

### Authentication

Enable:

```text
Email/Password
Google
```

### Cloud Firestore

Create the default Firestore database:

```text
(default)
```

For detailed Firebase configuration and security-rule instructions, see:

```text
SETUP.md
```

---

## 4. Start the Development Server

```bash
npm run dev
```

The application will start in development mode.

Open the local development URL shown in your terminal.

---

# 🔒 Firestore Security

Cloud Firestore security rules should be configured before deploying the application.

The recommended production rules are provided in:

```text
SETUP.md
```

> ⚠️ Never commit private credentials, API secrets, service-account keys, or other sensitive information to GitHub.

Use environment variables for sensitive configuration when necessary.

---

# 🧪 Development Principles

CryptoChat follows several development principles.

### Separation of Concerns

The application separates:

```text
UI
│
├── Algorithm Configuration
├── Algorithm Execution
├── Cryptographic Logic
└── Firebase Services
```

This makes individual parts easier to develop and maintain.

### Reusability

Common UI components are reused across multiple algorithm simulations.

### Testability

Cryptographic calculations are kept separate from UI components whenever possible so they can be independently tested.

### Educational Focus

The goal is not simply to display an algorithm's output.

The platform should help users understand:

> **How does the algorithm work?**

and

> **Why does it produce this result?**

---

# 📖 Learning Flow

CryptoChat follows an interactive learning approach:

```text
Learn
  ↓
Understand the Concept
  ↓
Experiment with the Simulator
  ↓
Observe the Result
  ↓
Solve Challenges
  ↓
Discuss Through Chat
  ↓
Save Progress
```

This approach aims to transform cryptography learning from a purely theoretical experience into an interactive and practical one.

---

# 🗺️ Future Improvements

Possible future improvements include:

* [ ] Add more cryptographic algorithms
* [ ] Add step-by-step algorithm visualization
* [ ] Add difficulty levels for challenges
* [ ] Add user achievement and badge systems
* [ ] Add learning progress analytics
* [ ] Add more interactive cryptography exercises
* [ ] Add additional authentication providers
* [ ] Improve accessibility
* [ ] Add automated testing
* [ ] Add more educational resources
* [ ] Improve mobile responsiveness
* [ ] Add instructor/teacher features

---

# 🎓 Academic Project

CryptoChat is a student-developed educational software project created by students of the **Department of Computer Science and Engineering (CSE), Green University of Bangladesh (GUB)**.

The project combines concepts from:

* Cryptography
* Web Development
* Software Engineering
* Database Systems
* Authentication
* Real-Time Applications
* Interactive Learning

---

# 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

### Create a branch

```bash
git checkout -b feature/your-feature
```

### Make your changes

Implement and test your changes locally.

### Commit your changes

```bash
git add .
git commit -m "Add your feature"
```

### Push your branch

```bash
git push origin feature/your-feature
```

Then open a **Pull Request** on GitHub.

---

# 👥 Contributors

### Irfan Ferdous Siam

**BSc in Computer Science and Engineering**
**Green University of Bangladesh (GUB)**

### Robin Hossain

**BSc in Computer Science and Engineering**
**Green University of Bangladesh (GUB)**

---

# ⭐ Project Vision

> **Learn cryptography by understanding it, experimenting with it, and solving problems with it.**

CryptoChat aims to provide a simple and interactive environment where beginners can move from:

```text
Cryptography Theory
        ↓
Interactive Simulation
        ↓
Experimentation
        ↓
Challenges
        ↓
Practical Understanding
```

---

# 📄 License

This project is developed for **educational and academic purposes**.

See the repository's `LICENSE` file for the applicable license and terms.
