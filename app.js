const express = require('express');
const mysql = require('mysql2');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


//  CONFIG 
app.set('view engine', 'ejs');

//  CONNEXION MYSQL 
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'gestion_conges'
});

const EMPLOYEE_CODE = '';
const EMPLOYEE_NAME = '';

app.get('/conges', (req, res) => {
    const sql = "SELECT * FROM conges";
    pool.query(sql, (err, results) => {
        if (err) throw err;
        res.render('demandes', { conges: results });
    });
});


app.get('/conges/new', (req, res) => {
    res.render('form', { conge: null });
});

app.post('/conges', (req, res) => {
    const { employee_name, employee_code, start_date, end_date, motif } = req.body;

    const start = new Date(start_date);
    const end = new Date(end_date);
    const duree = (end - start) / (1000 * 60 * 60 * 24) + 1;

    if (start > end || duree > 30) {
        return res.send("Erreur : dates invalides ou durée > 30 jours");
    }

    const sql = `
        INSERT INTO conges 
        (employee_code, employee_name, start_date, end_date, motif, status)
        VALUES (?, ?, ?, ?, ?, 'EN_ATTENTE')
    `;

    pool.query(sql, [employee_code, employee_name, start_date, end_date, motif], () => {
        res.redirect('/conges');
    });
});

app.get('/conges/:id/edit', (req, res) => {
    const sql = "SELECT * FROM conges WHERE id = ?";
    pool.query(sql, [req.params.id], (err, results) => {
        if (err) throw err;
        if (results[0].status !== 'EN_ATTENTE') {
            return res.send("Modification interdite");
        }
        res.render('form', { conge: results[0] });
    });
});

app.post('/conges/:id', (req, res) => {
    const { employee_name, employee_code, start_date, end_date, motif } = req.body;

    const sql = `
        UPDATE conges 
        SET employee_code=?, employee_name=?, start_date=?, end_date=?, motif=?
        WHERE id=? AND status='EN_ATTENTE'
    `;

    pool.query(sql, [employee_code, employee_name, start_date, end_date, motif, req.params.id], () => {
        res.redirect('/conges');
    });
});


app.post('/conges/:id/delete', (req, res) => {
    const sql = "DELETE FROM conges WHERE id=? AND status='EN_ATTENTE'";
    pool.query(sql, [req.params.id], () => {
        res.redirect('/conges');
    });
});

app.listen(3000, () => {
    console.log("Serveur lancé sur http://localhost:3000/conges");
});

