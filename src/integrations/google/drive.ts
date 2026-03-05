const loadGis = () =>
  new Promise<void>((resolve, reject) => {
    if ((window as any).google?.accounts?.oauth2) return resolve();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load Google Identity Services"));
    document.head.appendChild(s);
  });

let cachedToken: { value: string; expiresAt: number } | null = null;

const getAccessToken = async () => {
  await loadGis();
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt - now > 30_000) return cachedToken.value;
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string;
  if (!clientId) throw new Error("Missing VITE_GOOGLE_CLIENT_ID");
  return new Promise<string>((resolve, reject) => {
    const tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: "https://www.googleapis.com/auth/drive.file",
      prompt: "consent",
      callback: (resp: any) => {
        if (resp.error) {
          reject(new Error(resp.error));
          return;
        }
        cachedToken = { value: resp.access_token, expiresAt: now + 3500 * 1000 };
        resolve(resp.access_token);
      },
    });
    tokenClient.requestAccessToken();
  });
};

export const uploadToDrive = async (file: Blob, filename: string, mimeType: string) => {
  const token = await getAccessToken();
  const boundary = "-------314159265358979323846";
  const metadata = { name: filename, mimeType };
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${mimeType}\r\n\r\n`;
  const tail = `\r\n--${boundary}--`;
  const reader = new FileReader();
  const arrayBuffer: ArrayBuffer = await new Promise((res) => {
    reader.onload = () => res(reader.result as ArrayBuffer);
    reader.readAsArrayBuffer(file);
  });
  const combined = new Blob([body, new Uint8Array(arrayBuffer), tail], { type: `multipart/related; boundary=${boundary}` });
  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: combined,
  });
  if (!res.ok) throw new Error(`Drive upload failed: ${res.status}`);
  const json = await res.json();
  return { id: json.id as string, webViewLink: `https://drive.google.com/file/d/${json.id}/view` };
};
