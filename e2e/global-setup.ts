async function globalSetup() {
  const apiUrl = process.env['API_URL'] ?? 'http://localhost:3000';
  await fetch(`${apiUrl}/api/v1/_test/reset`, { method: 'DELETE' });
}

export default globalSetup;
