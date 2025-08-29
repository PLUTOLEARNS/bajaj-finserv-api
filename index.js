const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        is_success: false,
        message: "Too many requests, please try again later"
    }
});
app.use(limiter);

// Request logging
app.use(morgan('combined'));

// Body parsing with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Input validation middleware
const validateBfhlInput = [
    body('data')
        .isArray()
        .withMessage('Data must be an array')
        .isLength({ min: 1, max: 1000 })
        .withMessage('Array must contain 1-1000 items'),
    body('data.*')
        .custom(value => {
            if (typeof value !== 'string' && typeof value !== 'number') {
                throw new Error('Array items must be strings or numbers');
            }
            if (typeof value === 'string' && value.length > 100) {
                throw new Error('String items must be less than 100 characters');
            }
            return true;
        })
];

function processData(data) {
    try {
        const oddNumbers = [];
        const evenNumbers = [];
        const alphabets = [];
        const specialCharacters = [];
        let sum = 0;
        const allAlphabeticChars = [];
        
        data.forEach(item => {
            const str = String(item);
            
            if (!isNaN(str) && !isNaN(parseFloat(str)) && str.trim() !== '') {
                const num = parseInt(str);
                if (!isNaN(num)) {
                    sum += num;
                    
                    if (num % 2 === 0) {
                        evenNumbers.push(str);
                    } else {
                        oddNumbers.push(str);
                    }
                }
            }
            else if (/^[a-zA-Z]+$/.test(str)) {
                alphabets.push(str.toUpperCase());
                for (let char of str) {
                    allAlphabeticChars.push(char);
                }
            }
            else if (str.trim() !== '') {
                specialCharacters.push(str);
            }
        });
        
        let concatString = '';
        const reversedChars = allAlphabeticChars.reverse();
        
        for (let i = 0; i < reversedChars.length; i++) {
            if (i % 2 === 0) {
                concatString += reversedChars[i].toUpperCase();
            } else {
                concatString += reversedChars[i].toLowerCase();
            }
        }
        
        return {
            odd_numbers: oddNumbers,
            even_numbers: evenNumbers,
            alphabets: alphabets,
            special_characters: specialCharacters,
            sum: sum.toString(),
            concat_string: concatString
        };
    } catch (error) {
        console.error('Error in processData:', error);
        throw new Error('Data processing failed');
    }
}

app.post('/bfhl', validateBfhlInput, (req, res) => {
    try {
        // Check validation results
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                is_success: false,
                message: "Validation failed",
                errors: errors.array()
            });
        }

        const { data } = req.body;
        
        if (!data || !Array.isArray(data)) {
            return res.status(400).json({
                is_success: false,
                message: "Invalid input: 'data' should be an array"
            });
        }
        
        const result = processData(data);
        
        const response = {
            is_success: true,
            user_id: "soumil_gupta_27062004", 
            email: "soumil.gupta2022@vitstudent.ac.in",
            roll_number: "22BCI0319",
            odd_numbers: result.odd_numbers,
            even_numbers: result.even_numbers,
            alphabets: result.alphabets,
            special_characters: result.special_characters,
            sum: result.sum,
            concat_string: result.concat_string
        };
        
        res.status(200).json(response);
        
    } catch (error) {
        console.error('Error in /bfhl endpoint:', error);
        res.status(500).json({
            is_success: false,
            message: "Internal server error"
        });
    }
});

app.get('/bfhl', (req, res) => {
    try {
        res.status(200).json({
            operation_code: 1
        });
    } catch (error) {
        console.error('Error in GET /bfhl:', error);
        res.status(500).json({
            is_success: false,
            message: "Internal server error"
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    try {
        res.status(200).json({
            status: 'OK',
            message: 'Server is running',
            timestamp: new Date().toISOString(),
            uptime: process.uptime()
        });
    } catch (error) {
        console.error('Error in health check:', error);
        res.status(500).json({
            status: 'ERROR',
            message: 'Health check failed'
        });
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        is_success: false,
        message: "Endpoint not found"
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
        is_success: false,
        message: "Internal server error"
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
