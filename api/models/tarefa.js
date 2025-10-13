// api/models/tarefa.js
const getTarefaModel = (sequelize, { DataTypes }) => {
  const Tarefa = sequelize.define(
    "tarefa",
    {
      objectId: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      descricao: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { notEmpty: true },
      },
      concluida: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      timestamps: true,
      underscored: true,
    }
  );

  return Tarefa;
};

export default getTarefaModel;