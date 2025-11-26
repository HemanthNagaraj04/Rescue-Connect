# RescueConnect 🚨

RescueConnect is a centralized emergency coordination platform designed to streamline communication and resource allocation during calamities. It connects citizens, rescue agencies (Police, Fire, Medical, NGOs), and a central command center to ensure rapid and effective response.

![RescueConnect](https://img.shields.io/badge/Status-Prototype-blue) ![License](https://img.shields.io/badge/License-MIT-green)

## 🌟 Key Features

### For Citizens 🙋‍♂️
*   **Public Incident Reporting**: Report emergencies (Fire, Flood, Accident) instantly without registration.
*   **GPS Location Sharing**: Automatically detect and send precise location coordinates.
*   **Find Nearby Help**: View a real-time map of available rescue agencies and get direct contact numbers.

### For Rescue Agencies 🚑
*   **Role-Based Registration**: Secure sign-up with document verification (mock) for different agency types.
*   **Real-Time Availability Status**: Toggle status (Available, Busy, Offline) to signal readiness.
*   **Resource Management**: Declare available assets (Ambulances, Fire Trucks, Personnel) during registration.
*   **Live Dashboard**: View incidents assigned to your unit and navigate to locations.

### For Central Command (Admin) 👮‍♂️
*   **Live Map Board**: A comprehensive view of all incidents and active units on a shared map.
*   **Agency Approval System**: Review and approve/reject new agency registrations.
*   **AI-Powered Coordination**: Uses **Google Gemini AI** to analyze incident severity, assess risks, and recommend an action plan.
*   **Dispatch System**: Manually assign specific units to incidents based on proximity and capability.

## 🛠️ Tech Stack

This project is built using a modern, performance-oriented stack:

*   **Frontend Framework**: [React 19](https://react.dev/) (via Vite)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Maps**: [Leaflet](https://leafletjs.com/) & [React Leaflet](https://react-leaflet.js.org/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **AI Integration**: [Google GenAI SDK](https://www.npmjs.com/package/@google/genai) (Gemini 2.5 Flash)
*   **Build Tool**: [Vite](https://vitejs.dev/)

## 🚀 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites
*   Node.js (v18 or higher)
*   npm (v9 or higher)

### Installation

1.  **Clone or Download** the repository.
2.  **Navigate** to the project directory:
    ```bash
    cd rescue-connect
    ```
3.  **Install Dependencies**:
    ```bash
    npm install
    ```
    *If you are setting this up from raw files, ensure you install the following:*
    ```bash
    npm install react react-dom leaflet lucide-react @google/genai
    npm install -D vite @vitejs/plugin-react tailwindcss postcss autoprefixer typescript @types/react @types/react-dom @types/leaflet @types/node
    ```

4.  **Environment Configuration**:
    Create a `.env` file in the root directory and add your Google Gemini API key:
    ```env
    VITE_API_KEY=your_google_gemini_api_key
    ```

5.  **Run the Development Server**:
    ```bash
    npm run dev
    ```

6.  **Open in Browser**:
    Visit `http://localhost:5173` to see the application.

## 📂 Project Structure