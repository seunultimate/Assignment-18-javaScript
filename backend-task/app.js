const express = require('express');
const app = express();
const port = 3300;

app.use(express.json());

app.use("/api/upload", require("./routes/uploadRoute"));




app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});