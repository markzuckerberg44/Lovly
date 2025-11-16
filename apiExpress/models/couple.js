import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Couple = sequelize.define("Couple", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
  },
  created_at: DataTypes.DATE,
  relationship_start_date: DataTypes.DATE
}, {
  tableName: "couples",
  timestamps: false,
});

export default Couple;