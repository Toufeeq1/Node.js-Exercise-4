import express from "express";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const db_user = process.env.DB_USER;
const db_host = process.env.DB_HOST;
const db_password = process.env.DB_PASSWORD;
const db_database = process.env.DB_DATABASE;

const app = express();

app.use(express.json());

const pool = mysql.createPool({
  user: db_user,
  host: db_host,
  password: db_password,
  database: db_database,
});

app.listen(5050, () => {
  console.log("http://localhost:5050");
});

const getPick_n_stealDB = async () => {
  const [getpick_n_stealdbData] = await pool.query("SELECT * FROM employees;");
  return getpick_n_stealdbData;
};

app.get("/pick_n_steal", async (req, res) => {
  res.json({ employees: await getPick_n_stealDB() });
});

const getSinglePick_n_stealDB = async (employee_id) => {
  let [getsingepick_n_stealDBData] = await pool.query(
    "SELECT * FROM employees WHERE employee_id = ?;",
    [employee_id],
  );
  return getsingepick_n_stealDBData;
};

app.get("/pick_n_steal/:employee_id", async (req, res) => {
  const { employee_id } = req.params;
  res.json({ employee: await getSinglePick_n_stealDB(employee_id) });
});

const postAndReturnPick_n_stealDB = async (
  first_name,
  last_name,
  email,
  phone_number,
  department,
  salary,
) => {
  await pool.query(
    "INSERT INTO `employees` ( `first_name`, `last_name`, `email`, `phone_number`, `department`, `salary`) VALUES ( ?, ?, ?, ?, ?, ?);",
    [first_name, last_name, email, phone_number, department, salary],
  );

  const [getDBData] = await pool.query("SELECT * FROM employees;");
  return getDBData;
};

app.post("/pick_n_steal", async (req, res) => {
  const { first_name, last_name, email, phone_number, department, salary } =
    req.body;
  res.json({
    employees: await postAndReturnPick_n_stealDB(
      first_name,
      last_name,
      email,
      phone_number,
      department,
      salary,
    ),
  });
});

const deletePick_n_stealDB = async (employee_id) => {
  await pool.query("DELETE FROM `employees` WHERE (`employee_id` = ?);", [
    employee_id,
  ]);
  const [getDBData] = await pool.query("SELECT * FROM employees;");
  return getDBData;
};

app.delete("/pick_n_steal/:id", async (req, res) => {
  const { id } = req.params;
  res.json({ employee: await deletePick_n_stealDB(id) });
});

const patchPick_n_stealDB = async (
  employee_id,
  first_name,
  last_name,
  email,
  phone_number,
  department,
  salary,
) => {
  await pool.query(
    `UPDATE employees
   SET
     first_name = COALESCE(?, first_name),
     last_name = COALESCE(?, last_name),
     email = COALESCE(?, email),
     phone_number = COALESCE(?, phone_number),
     department = COALESCE(?, department),
     salary = COALESCE(?, salary)
   WHERE employee_id = ?`,
    [
      first_name,
      last_name,
      email,
      phone_number,
      department,
      salary,
      employee_id,
    ],
  );

  const [getDBData] = await pool.query("SELECT * FROM employees;");
  return getDBData;
};

app.patch("/pick_n_steal", async (req, res) => {
  let {
    employee_id,
    first_name,
    last_name,
    email,
    phone_number,
    department,
    salary,
  } = req.body;
  const info = await patchPick_n_stealDB(
    employee_id,
    first_name,
    last_name,
    email,
    phone_number,
    department,
    salary,
  );

  res.json(info)
});
