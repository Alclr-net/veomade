import connectDb from "./db/index.js";
import { app } from "./app.js";
import "dotenv/config";
connectDb()
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log(`Server is running at port ${process.env.PORT}`);
    }).on("error", (error) => {
      console.log(error);
    });
  })
  .catch((err) => console.error(err));
