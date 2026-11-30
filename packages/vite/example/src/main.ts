const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
    throw new Error("Missing #app element");
}

app.innerHTML = `
    <main>
        <h1>@badag/vite</h1>
        <p>The Vite plugin is loaded from the workspace package.</p>
    </main>
`;
