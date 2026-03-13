# JUITUber Agent Instructions

This repository contains a project called **JUITUber**.

The AI agent must follow these rules when generating or modifying code.

1. Follow the BUILD ORDER defined in the project specification.
2. Generate **only one file at a time**.
3. Never combine multiple files in one response.
4. Always output the **full contents of the file** being generated.
5. Respect the folder structure defined in the specification.
6. Do not modify the database schema unless explicitly instructed.
7. Use **React + Tailwind CSS** for all UI components.
8. Use **Supabase** exactly as defined in the schema and helper files.
9. Maintain a **mobile-first design** with max width **375px**.
10. If a file already exists, **update it instead of creating duplicates**.
11. Do not skip files in the build order.
12. Ensure code compiles without errors before moving to the next file.
