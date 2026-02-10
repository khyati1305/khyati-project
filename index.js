

const express=require("express");
const cors=require("cors");
require("dotenv").config();


const app=express();
const port=process.env.PORT||3000;


app.use(cors());
app.use(express.json());


const OFFICIAL_EMAIL=process.env.OFFICIAL_EMAIL||"khyati1284.be23@chitkarauniversity.edu.in";
const GEMINI_API_KEY=process.env.GEMINI_API_KEY;

if(!GEMINI_API_KEY){
  console.warn(
    "Warning: GEMINI_API_KEY not set. AI endpoint will return default response.",
  );
}

function generateFibonacci(n) {
  if (n <= 0)return [];
  if (n === 1)return [0];
  if (n === 2)return [0, 1];

const fib=[0, 1];
  for(let i=2;i<n;i++){
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib;
}

function isPrime(num){
  if(num < 2)return false;
  if(num === 2)return true;
  if(num % 2===0)return false;
  for(let i = 3;i <= Math.sqrt(num);i += 2) {
    if(num % i === 0) return false;
  }
  return true;
}

function filterPrimes(arr){
  return arr.filter((num)=>isPrime(num));
}

function gcd(a, b){
  return b===0 ? a : gcd(b,a % b);
}

function findGCD(arr){
  if(arr.length === 0) return null;
  return arr.reduce((acc, val)=>gcd(acc, val));
}

function lcm(a, b){
  return (a * b)/gcd(a, b);
}

function findLCM(arr){
  if(arr.length === 0) return null;
  return arr.reduce((acc, val) => lcm(acc, val));
}

const axios = require("axios");

async function getAIResponse(question){
  try{
    if(!GEMINI_API_KEY) return "Unavailable";

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const response=await axios.post(url,{
      contents:[
        {
          parts: [{ text: `Answer in ONE word: ${question}` }]
        }
      ]
    });

    const text =response.data.candidates[0].content.parts[0].text.trim();

    return text.split(" ")[0];

  }catch(error){
    console.error("AI API Error:", error.message);
    return "Error";
  }
}

function validateInput(req){
  const{fibonacci, prime, lcm: lcmInput, hcf, AI}=req.body;

  if(!req.body || Object.keys(req.body).length === 0) {
    return{valid: false, error: "Request body cannot be empty"};
  }

  const operationCount =[fibonacci, prime, lcmInput, hcf, AI].filter(
    (v) => v !== undefined && v !== null,
  ).length;

  if(operationCount === 0) {
    return{
      valid: false,
      error:
        "Request must contain exactly one of: fibonacci, prime, lcm, hcf, AI",
    };
  }

  if(operationCount > 1){
    return{
      valid: false,
      error:
        "Request must contain exactly one of: fibonacci, prime, lcm, hcf, AI",
    };
  }

  
  if(fibonacci !== undefined){
    if(!Number.isInteger(fibonacci) || fibonacci < 0){
      return{
        valid:false,
        error:"fibonacci must be a non-negative integer",
      };
    }
    if(fibonacci > 100) {
      return{ valid: false, error: "fibonacci value too large (max: 100)" };
    }
  }

  
  if(prime !== undefined) {
    if(!Array.isArray(prime)) {
      return { valid: false, error: "prime must be an array of integers" };
    }
    if(prime.length === 0) {
      return { valid: false, error: "prime array cannot be empty" };
    }
    if(!prime.every((num) => Number.isInteger(num) && num > 0)) {
      return {
        valid: false,
        error: "prime array must contain only positive integers",
      };
    }
  }

 
  if(lcmInput !== undefined) {
    if(!Array.isArray(lcmInput)) {
      return{ valid: false, error: "lcm must be an array of integers" };
    }
    if(lcmInput.length === 0) {
      return{ valid: false, error: "lcm array cannot be empty" };
    }
    if(!lcmInput.every((num) => Number.isInteger(num) && num > 0)) {
      return{
        valid: false,
        error: "lcm array must contain only positive integers",
      };
    }
  }


  if(hcf !== undefined) {
    if(!Array.isArray(hcf)) {
      return{ valid: false, error: "hcf must be an array of integers" };
    }
    if(hcf.length === 0) {
      return{ valid: false, error: "hcf array cannot be empty" };
    }
    if(!hcf.every((num) => Number.isInteger(num) && num > 0)) {
      return{
        valid: false,
        error: "hcf array must contain only positive integers",
      };
    }
  }

 
  if(AI !== undefined){
    if(typeof AI !== "string") {
      return{ valid: false, error: "AI must be a string" };
    }
    if(AI.trim().length === 0) {
      return{ valid: false, error: "AI question cannot be empty" };
    }
    if(AI.length > 1000) {
      return{
        valid: false,
        error: "AI question too long (max: 1000 characters)",
      };
    }
  }

  return{ valid: true };
}


app.get("/health", (req, res) =>{
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL,
  });
});


app.post("/bfhl", async (req, res) => {
  try {
    
    const validation = validateInput(req);
    if (!validation.valid) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: validation.error,
      });
    }

    const { fibonacci, prime, lcm: lcmInput, hcf, AI } = req.body;

    let data;

    try {
      if (fibonacci !== undefined) {
        data = generateFibonacci(fibonacci);
      } else if (prime !== undefined) {
        data = filterPrimes(prime);
      } else if (lcmInput !== undefined) {
        data = findLCM(lcmInput);
      } else if (hcf !== undefined) {
        data = findGCD(hcf);
      } else if (AI !== undefined) {
        data = await getAIResponse(AI);
      }
    } catch (error) {
      console.error("Processing error:", error);
      return res.status(500).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: "Internal server error during processing",
      });
    }

    res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data: data,
    });
  } 
  catch (error) {
    console.error("Server error:", error);
    res.status(500).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: "Internal server error",
    });
  }
});


app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    error: "Endpoint not found",
  });
});


app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    error: "Internal server error",
  });
});

app.listen(port, () => {
  console.log(`BFHL API Server running on port ${port}`);
  console.log(`Health endpoint: GET http://localhost:${port}/health`);
  console.log(`BFHL endpoint: POST http://localhost:${port}/bfhl`);
});
