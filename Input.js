import React, { useState } from "react"; import axios from "axios"; import { Container, TextField, Button, Snackbar, Alert, Paper, Typography } from "@mui/material";
function Input() { const [inputText, setInputText] = useState("");
const [result, setResult] = useState(null); const [blocked, setBlocked] = useState(false); const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });
const handleCheck = async () => { setResult(null); try {
const response = await axios.post("http://127.0.0.1:5000/predict", { text: inputText,
});
setResult(response.data.prediction);
if (response.data.blocked) { setBlocked(true);
setSnackbar({ open: true, message: "⚠ You have been blocked for entering a malicious input!", severity: "error" });
} else { setSnackbar({ open: true, message: "✅ Input is safe!", severity:
"success" });
}
} catch (error) { setSnackbar({ open: true, message: "✅ Error: Unable to connect to server", severity: "error" });
}
};
return (
<Container maxWidth="sm" sx={{ mt: 5 }}>
<Paper elevation={3} sx={{ padding: 3, textAlign: "center", borderRadius: 3 }}>
<Typography variant="h5" gutterBottom>
SQL Injection Detection
</Typography>
{blocked && (
<Alert severity="error" sx={{ mb: 2 }}>
⚠ You have been blocked for entering malicious input!
</Alert>
)}
<TextField fullWidth label="Enter text to check for SQL Injection" variant="outlined" value={inputText} onChange={(e) => setInputText(e.target.value)} sx={{ mb: 2 }} disabled={blocked}
/>
<Button variant="contained" color="primary" onClick={handleCheck} fullWidth disabled={blocked}>
Check
</Button>
{result && (
<Alert severity={result === "Malicious" ? "error" : "success"} sx={{ mt: 2 }}>
Result: {result}
</Alert>
)}
</Paper>
{/* Snackbar for notifications */}
<Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
<Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
{snackbar.message}
</Alert>
</Snackbar>
</Container>
); }
export default Input;