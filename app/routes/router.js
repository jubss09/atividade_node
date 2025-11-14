require('dotenv').config();
const express = require('express');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: false }));

app.get('/', (req, res) => {
    res.render('contato', { errors: [], formData: {} });
});

app.post(
    '/',
    [
        body('nome').notEmpty().withMessage('O nome é obrigatório.'),
        body('email').isEmail().withMessage('E-mail inválido.'),
        body('telefone').notEmpty().withMessage('Telefone é obrigatório.'),
        body('assunto').notEmpty().withMessage('Assunto é obrigatório.'),
        body('mensagem').notEmpty().withMessage('Mensagem é obrigatória.'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        const formData = req.body;
        if (!errors.isEmpty()) {
            return res.render('contato', { errors: errors.array(), formData });
        }
        
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            subject: `Formulário de Contato: ${formData.assunto}`,
            text: `
       Nome: ${formData.nome}
       E-mail: ${formData.email}
       Telefone: ${formData.telefone}
       Assunto: ${formData.assunto}
       Mensagem: ${formData.mensagem}
     `,
        };
        try {
            await transporter.sendMail(mailOptions);
            res.render('sucesso');
        } catch (err) {
            console.error(err);
            res.send('Erro ao enviar o e-mail.');
        }
    }
);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));