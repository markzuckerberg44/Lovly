"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ImportantEvent extends Model {
    static associate(models) {
     ImportantEvent.belongsTo(models.Couple, { 
        foreignKey: 'couple_id',
      });
    }
  }

  ImportantEvent.init(
    {
      id: {
        type: DataTypes.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      couple_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      title: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      event_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      event_time: {
        type: DataTypes.TIME,
      },
      location: {
        type: DataTypes.TEXT,
      },
      description: {
        type: DataTypes.TEXT,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: "ImportantEvent",
      tableName: "important_events",
      timestamps: false,
      underscored: true,
    }
  );

  return ImportantEvent;
};