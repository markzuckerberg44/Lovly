const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => { 

  const Couple = sequelize.define("Couple", {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false, 
    },
    created_at: DataTypes.DATE,
    relationship_start_date: DataTypes.DATE
  }, {
    tableName: "couples",
    timestamps: false,
  });


  return Couple;
};