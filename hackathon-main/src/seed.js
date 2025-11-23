import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { loadPlansFromExcel } from "./utils/dataLoader.js";

dotenv.config();
connectDB();

const run = async () => {
  await loadPlansFromExcel("../dataset/SubscriptionUseCase_Dataset.xlsx");
  process.exit();
};

run();
