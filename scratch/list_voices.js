const API_KEY = "sk_3e7f3c42175ca3f289c074ea6dbe2c8620f816afcccefbed";
async function listVoices() {
  const response = await fetch("https://api.elevenlabs.io/v1/voices", {
    headers: { "xi-api-key": API_KEY }
  });
  const data = await response.json();
  console.log(JSON.stringify(data, null, 2));
}
listVoices();
