import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Plan from "../models/Plan.js";
import Discount from "../models/Discount.js";

/**
 * Seed initial data into the database
 * - Creates an admin user if not exists
 * - Creates default subscription plans (6 months, 1 year)
 * - Creates sample discount codes
 */
export const loadInitialData = async () => {
  try {
    // 1. Seed Admin User
    const adminEmail = "admin@example.com";
    let adminUser = await User.findOne({ email: adminEmail });

    if (!adminUser) {
      const hashedPassword = await bcrypt.hash("Admin@123", 10);
      adminUser = await User.create({
        name: "System Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      });
      console.log("✅ Admin user created:", adminUser.email);
    } else {
      console.log("ℹ️ Admin user already exists:", adminUser.email);
    }

    // 2. Seed Plans
    const defaultPlans = [
      {
        name: "6 Month Plan",
        price: 3000,
        duration: 6, // months
        dataQuota: "500GB",
      },
      {
        name: "1 Year Plan",
        price: 5500,
        duration: 12, // months
        dataQuota: "1TB",
      },
    ];

    for (let plan of defaultPlans) {
      const exists = await Plan.findOne({ name: plan.name });
      if (!exists) {
        await Plan.create(plan);
        console.log(`✅ Plan created: ${plan.name}`);
      } else {
        console.log(`ℹ️ Plan already exists: ${plan.name}`);
      }
    }

    // 3. Seed Discounts
    const defaultDiscounts = [
      {
        code: "NEWUSER10",
        percentage: 10,
        validFrom: new Date(),
        validTo: new Date(new Date().setMonth(new Date().getMonth() + 6)),
      },
      {
        code: "YEARLY20",
        percentage: 20,
        validFrom: new Date(),
        validTo: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
      },
    ];

    for (let discount of defaultDiscounts) {
      const exists = await Discount.findOne({ code: discount.code });
      if (!exists) {
        await Discount.create(discount);
        console.log(`✅ Discount created: ${discount.code}`);
      } else {
        console.log(`ℹ️ Discount already exists: ${discount.code}`);
      }
    }

    console.log("🎉 Initial data loaded successfully");
  } catch (error) {
    console.error("❌ Error seeding data:", error.message);
  }
};
