import React, { useState, useEffect } from "react";
import axios from "axios"; import {
Container,Table,TableContainer,TableHead,TableBody,TableRow,
TableCell,
Button,
Alert,
Grid,
Paper,
Typography,
Snackbar,
TextField,
TablePagination,
Card,
CardContent, } from "@mui/material"; import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie,
Cell } from "recharts";
function Admin() { const [blockedIPs, setBlockedIPs] =
useState([]); const [safeInputs, setSafeInputs] = useState([]); const [filteredIPs, setFilteredIPs] = useState([]); const [searchDate, setSearchDate] = useState(""); const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info"
}); const [barChartData, setBarChartData] = useState([]); const [pieChartData, setPieChartData] = useState([]); const [page, setPage] = useState(0);
const [rowsPerPage, setRowsPerPage] = useState(5);
useEffect(() => {
fetchData(); },
[]);
useEffect(() => { if (searchDate) { setFilteredIPs(
blockedIPs.filter((ip) => ip.timestamp.startsWith(searchDate))
); } else { setFilteredIPs(blockedIPs);
}
}, [searchDate, blockedIPs]);
const fetchData = async () => { try { const
blockedResponse = await axios.get("http://127.0.0.1:5000/blocked-ips"); const safeResponse = await
axios.get("http://127.0.0.1:5000/safeinputs");
setBlockedIPs(blockedResponse.data);
setSafeInputs(safeResponse.data); generateCharts(blockedResponse.data, safeResponse.data);
} catch (error) { console.error("Error fetching data:", error);
}
};
const handleUnblock = async (ip) => {
try {
await axios.post("http://127.0.0.1:5000/unblock", { ip });
const updatedIPs = blockedIPs.filter((ipData) => ipData.ip !== ip);
setBlockedIPs(updatedIPs);
generateCharts(updatedIPs, safeInputs);
setSnackbar({ open: true, message: `✅ IP ${ip} has been unblocked.`, severity: "success" }); } catch (error) { setSnackbar({ open:
true, message: "✅ Error unblocking IP", severity: "error" });
}
};
const generateCharts = (blockedData, safeData) => {
const dateCounts = {};
blockedData.forEach((entry) => { const date = entry.timestamp.split(" ")[0]; dateCounts[date] = { blocked: (dateCounts[date]?.blocked || 0) + 1, safe: 0 }; });
safeData.forEach((entry) => { const date
= entry.timestamp.split(" ")[0]; if (!dateCounts[date]) { dateCounts[date] = { blocked: 0, safe: 1 };
} else { dateCounts[date].safe += 1;
}
});
setBarChartData(Object.keys(dateCounts).map((date) =>
({ date, ...dateCounts[date] }))); setPieChartData([
{ name: "Malicious Inputs", value: blockedData.length },
{ name: "Safe Inputs", value: safeData.length },
]);
};
const pieColors = ["#e74c3c", "#2ecc71"];
return (
<Container sx={{ mt: 5, mb: 5 }}>
<Typography variant="h4" textAlign="center" sx={{ mb: 4, fontWeight:
"bold" }}>
Admin Dashboard - Blocked & Safe Inputs
</Typography>
{/* ✅ Charts Section */}
<Grid container spacing={3} justifyContent="center">
<Grid item xs={12} md={6}>
<Card sx={{ backgroundColor: "#f5f5f5", boxShadow: 3 }}>
<CardContent>
<Typography variant="h6" textAlign="center" gutterBottom>
Blocked vs Safe Inputs Per Day
</Typography>
<BarChart width={400} height={300} data={barChartData}>
<XAxis dataKey="date" />
<YAxis />
<Tooltip />
<Legend />
<Bar dataKey="blocked" fill="#e74c3c" name="Blocked Inputs"
/>
<Bar dataKey="safe" fill="#2ecc71" name="Safe Inputs" />
</BarChart>
</CardContent>
</Card>
</Grid>
<Grid item xs={12} md={6}>
<Card sx={{ backgroundColor: "#f5f5f5", boxShadow: 3 }}>
<CardContent>
<Typography variant="h6" textAlign="center" gutterBottom>
Malicious vs Safe Inputs
</Typography>
<PieChart width={400} height={300}>
<Pie data={pieChartData} cx="50%" cy="50%"
outerRadius={100} dataKey="value" label>
{pieChartData.map((entry, index) => (
<Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} /> ))}
</Pie>
<Legend />
</PieChart>
</CardContent>
</Card>
</Grid>
</Grid>
{/* ✅ Search & Table Section */}
<Paper elevation={3} sx={{ mt: 5, p: 3 }}>
<Typography variant="h5" textAlign="center" sx={{ mb: 2 }}>
Blocked IPs List
</Typography>
<TextField label="Search by Date (YYYY-MM-DD)" variant="outlined" fullWidth
sx={{ mb: 3 }} value={searchDate} onChange={(e) => setSearchDate(e.target.value)}
/>
<TableContainer>
<Table>
<TableHead>
<TableRow sx={{ backgroundColor: "#ddd" }}>
<TableCell><strong>ID</strong></TableCell>
<TableCell><strong>IP Address</strong></TableCell>
<TableCell><strong>Malicious Input</strong></TableCell>
<TableCell><strong>Date & Time</strong></TableCell>
<TableCell><strong>Action</strong></TableCell>
</TableRow>
</TableHead>
<TableBody>
{filteredIPs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((ipData, index) => (
<TableRow key={index} hover>
<TableCell>{index + 1}</TableCell>
<TableCell>{ipData.ip}</TableCell>
<TableCell>{ipData.input}</TableCell>
<TableCell>{ipData.timestamp}</TableCell>
<TableCell>
<Button variant="contained" color="error" onClick={()
=> handleUnblock(ipData.ip)}>
UNBLOCK IP
</Button>
</TableCell>
</TableRow>
))}
</TableBody>
</Table>
</TableContainer>
<TablePagination component="div" count={filteredIPs.length} rowsPerPage={rowsPerPage}
page={page} onPageChange={(event, newPage) => setPage(newPage)} onRowsPerPageChange={(event) =>
setRowsPerPage(parseInt(event.target.value, 10))}
/>
</Paper>
<Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
<Alert severity={snackbar.severity}>{snackbar.message}</Alert>
</Snackbar>
</Container>
); }
export default Admin;