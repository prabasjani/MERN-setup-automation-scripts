const path = require("path");
const fs = require("fs");
const { chdir, cwd } = require("process");
const readline = require("readline");
const { execSync, spawn } = require("child_process");

const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const BLUE = "\x1b[34m";
const MAGENTA = "\x1b[35m";
const CYAN = "\x1b[36m";
const RESET = "\x1b[0m";

const capitalized = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Server file content/index file
const serverFileContent = `import express from "express";
import cors from "cors";
import { configDotenv } from "dotenv";
import { connectDB } from "./config/connectDB.js";

configDotenv();

const app = express();
const PORT = process.env.PORT || 3001;

// Common Middlewares
app.use(express.json());
app.use(cors());

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log("Server Running on PORT: " + PORT);
  });
});
`;

// Connection content for MONGO_DB
const connectDBContent = `import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB Connected!");
  } catch (error) {
    console.log(error.message);
  }
}; 
`;

// App.jsx/App.tsx file modified
const appFileContent = `import React from "react";

const App = () => {
  return (
    <div className="h-screen w-full bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col items-center space-y-4">
        <h1 className="text-6xl font-black text-white">React + Vite Project</h1>
        <p className="text-gray-300">
          This was an automation script written by{" "}
          <span className="text-white tracking-wider">PRABANJAN</span>
        </p>
        <p className="text-sm text-gray-400">
          Follow more on Github:{" "}
          <a href="https://github.com/prabasjani" className="text-gray-300">
            github.com/prabasjani
          </a>
        </p>
      </div>
    </div>
  );
};

export default App;
`;

// Interface for readline module to get User Input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// User Input Function
const askQuestion = (question) => {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
};

// The Main Project Setup Function
async function main() {
  // Ask Project Name
  const projectName = await askQuestion(
    `${BLUE}Enter Your Project Name: ${RESET}`
  );

  // Project Directory Path
  const projectDir = path.join(cwd(), projectName);

  try {
    // Check the Project Existence to Create the Project Directory
    if (fs.existsSync(projectDir)) {
      console.log(
        `${RED}${capitalized(
          projectName
        )} Project Already Exists! Try Different Project Name!${RESET}`
      );
      rl.close();
      return true;
    } else {
      console.log("\n");
      fs.mkdirSync(projectName);
      console.log(
        `${MAGENTA}${capitalized(projectName)} project in progress...${RESET}`
      );
      console.log("========================================\n");
    }

    // Server and Client Directory Path
    const serverDir = path.join(projectDir, "server");
    const clientDir = path.join(projectDir, "client");

    // Create Server/Backend Setup
    console.log(`${YELLOW}Setting Up Backend 🌐...${RESET}`);
    fs.mkdirSync(serverDir);
    chdir(serverDir);

    // Install the Dependencies for Server/Backend
    execSync("npm init -y");
    execSync("npm install express cors dotenv mongoose");
    execSync("npm install -D nodemon");

    // Server/Backend Folder Structure
    ["controllers", "models", "config", "routes", "utils"].map((folder) => {
      return fs.mkdirSync(folder);
    });

    // Server file, database connection file, env file and gitignore file
    fs.writeFileSync("server.js", serverFileContent);
    fs.writeFileSync("config/connectDB.js", connectDBContent);
    fs.writeFileSync(
      ".env",
      `PORT=3000\nMONGO_URI=mongodb://localhost:27017/${projectName}`
    );
    fs.writeFileSync(".gitignore", "node_modules\n.env");

    // Adding script for npm run dev
    execSync('npx npm-add-script -k "dev" -v "nodemon server.js"');
    execSync('npx npm-add-script -k "start" -v "node server.js"');

    // Add the type: CommonJS to Module in package.json
    const pkgFilePath = path.join(serverDir, "package.json");
    const pkgFile = JSON.parse(fs.readFileSync(pkgFilePath, "utf-8"));
    pkgFile.type = "module";

    // Append the type: module into package.json
    fs.writeFileSync(pkgFilePath, JSON.stringify(pkgFile, null, 2));

    console.log(`${CYAN}Backend/Server Setup Finished ❤️ ):\n${RESET}`);
    console.log("========================================\n");

    // Create Client/Frontend Setup
    console.log(`${YELLOW}Setting Up Frontend 🖥️...${RESET}`);
    fs.mkdirSync(clientDir);
    chdir(clientDir);

    // Ask User to Add Typescript
    const addTypescript = await askQuestion(
      `${BLUE}Do you want to Add TYPESCRIPT? (y/n): ${RESET}`
    );

    // Ask User to Install Tailwind CSS for Styling
    const addTailwind = await askQuestion(
      `${BLUE}Do you want to Install tailwind? (y/n): ${RESET}`
    );

    // Tailwind config/vite.config.js
    const tailwindConfig = `import { defineConfig } from 'vite'
      import react from '@vitejs/plugin-react'
      ${
        addTailwind.toLowerCase() === "y" &&
        "import tailwindcss from '@tailwindcss/vite'"
      }

      export default defineConfig({
        plugins: [
          react(),
          ${addTailwind.toLowerCase() === "y" && "tailwindcss()"}
        ],
      })`;

    // If User Want Typescript then Install Vite + Typescript
    if (addTypescript.toLowerCase() === "y") {
      execSync("npm create vite@latest . -- --template react-ts");
      // Override the vite.config.ts file from Client
      fs.writeFileSync("vite.config.ts", tailwindConfig);
      fs.writeFileSync("./src/App.tsx", appFileContent);
      console.log("\nReact+TypeScript Project Creating...");
    } else {
      // OR Install Vite + JavaScript
      execSync("npm create vite@latest . -- --template react");
      // Override the vite.config.js file from Client
      fs.writeFileSync("vite.config.js", tailwindConfig);
      fs.writeFileSync("./src/App.jsx", appFileContent);
      console.log("\nReact+JavaScript Project Creating...");
    }
    execSync("npm install axios react-router-dom");

    // If User want to Install Tailwind CSS
    if (addTailwind.toLowerCase() === "y") {
      execSync("npm install tailwindcss @tailwindcss/vite");
      fs.writeFileSync("./src/index.css", '@import "tailwindcss"');
      console.log("Tailwind CSS Installed for Styling...\n");
    } else {
      console.log("Default CSS Styling Applied...\n");
    }

    // Remove the Unwanted App.css file from Client/src
    fs.unlinkSync("./src/App.css");

    console.log(`${CYAN}Frontend/Client Setup Finished ❤️ ):\n${RESET}`);
    console.log("========================================\n");

    console.log(
      `${MAGENTA}${capitalized(projectName)} Project Setup Finished${RESET}`
    );
    // Ask User to Run the Project (Server and Client)
    const runProject = await askQuestion(
      `${BLUE}Do you want to RUN the Project (Server & Client) (y/n): ${RESET}`
    );

    if (runProject.toLowerCase() === "y") {
      console.log(`${CYAN}Starting Server and Client...\n${RESET}`);

      // Start the Server/Backend
      spawn("npm", ["run", "dev"], {
        cwd: serverDir,
        stdio: "inherit",
        shell: true,
      });

      // Start the Client/Frontend after delay
      setTimeout(() => {
        spawn("npm", ["run", "dev"], {
          cwd: clientDir,
          stdio: "inherit",
          shell: true,
        });

        // Auto Open the Browser
        setTimeout(() => {
          // Select the OS for the open command
          const openCmd =
            process.platform === "win32"
              ? "start"
              : process.platform === "darwin"
              ? "open"
              : "xdg-open";

          execSync(`${openCmd} http://localhost:5173`);
        }, 4000);
      }, 3000);
    } else {
      console.log(
        `${CYAN}Project Setup Done! You can Start the Project Manually\n${RESET}`
      );
      console.log(`${YELLOW}cd ${projectName}/server && npm run dev${RESET}`);
      console.log(`${YELLOW}cd ${projectName}/client && npm run dev\n${RESET}`);
    }
    console.log(`${GREEN}Happy Coding!!! By Prabanjan...😍${RESET}`);

    if (runProject.toLowerCase() === "y") {
      console.log("========================================\n");
      console.log(`${MAGENTA}${capitalized(projectName)} Project Logs${RESET}`);
      console.log("****************************************\n");
    }

    // Back to Root Directory and Remove the Automation Script
    chdir("../../");
    fs.unlinkSync("./mern-setup-automation.js");

    // Close the readline interface
    rl.close();
  } catch (error) {
    console.log(
      `${RED}Error while Creating ${capitalized(
        projectName
      )} Project!!!\n${RESET}`
    );
    console.log(`${RED}Error: ${error.message}${RESET}`);
    rl.close();
  }
}

// Call the Main Function
main();
