# **App Name**: DockerForge

## Core Features:

- Project Upload: Allows users to securely upload zipped project archives for analysis.
- Intelligent Tech Stack Analysis: Automatically detects the project's programming language, framework, database usage, and port hints using an advanced analysis tool.
- Optimized Docker Configuration Generation: Generates an optimized Dockerfile and a docker-compose.yml, complete with multi-stage builds and environment variable handling, using a template generation tool based on the detected tech stack.
- Configuration Review & Editing: Presents syntax-highlighted previews of the generated Dockerfile and docker-compose.yml, with inline editing capabilities.
- Real-time Build & Deployment Feedback: Streams live build logs and progress updates to the user interface via Socket.io during Docker image creation.
- Docker Hub Integration: Enables users to authenticate with Docker Hub and directly push the built Docker image to their specified repository.
- Local Image Download: Provides an option to download the built Docker image as a .tar archive for local deployment or distribution.

## Style Guidelines:

- The chosen dark color scheme evokes a modern, high-tech, and professional aesthetic, fitting for a developer tool. The primary hue, a rich blue, signifies reliability and technological advancement.
- Primary color: A vibrant blue-violet (#7070FF). This choice stands out brightly against the dark background, drawing attention to interactive elements and key information without being overly aggressive.
- Background color: A very dark desaturated blue-gray (#16161A). This deep background provides a calm, immersive canvas suitable for a glassmorphism effect, enhancing readability for code and technical text.
- Accent color: A dynamic sky blue (#4DBAFF). This color is analogous to the primary and adds another layer of visual interest, particularly effective for highlights, progress indicators, and actionable elements.
- Headline and Body font: 'Inter' (sans-serif) for a modern, legible, and objective feel. Note: currently only Google Fonts are supported.
- Utilize clean, vector-based icons that visually represent various programming languages, frameworks, and Docker concepts (e.g., containers, pushes, downloads). Icons should complement the glassmorphism aesthetic.
- Implement a clear, multi-step interface with well-defined sections for upload, analysis, preview, and actions. Glassmorphism elements should be used for cards, panels, and modal backgrounds, creating a sense of depth and focus.
- Incorporate subtle, smooth animations for drag-and-drop functionality, step transitions in the multi-flow process, and progress indicators during analysis and building to enhance user engagement and provide visual feedback.