export const academicData = {
    branches: [
        { id: "Common", name: "First Year (Common)" },
        { id: "CE", name: "Computer Engineering" },
        { id: "AIML", name: "AI & Machine Learning" },
        { id: "IT", name: "Information Technology" },
        { id: "EXTC", name: "Electronics & Telecomm." },
        { id: "Electrical", name: "Electrical Engineering" },
        { id: "Civil", name: "Civil Engineering" },
        { id: "Mechanical", name: "Mechanical Engineering" }
    ],
    // Structure: Branch -> Year -> Semester -> Subject -> Data
    subjects: {
        "Common": {
            "1": {
                "1": {
                    "Engineering Mathematics I": { questions: ["Explain Rank of Matrix", "Solve Euler's Theorem"], concepts: [] },
                    "Engineering Physics": {
                        questions: ["Explain interference in thin films", "Derive Schrödinger's wave equation", "What is Superconductivity?", "Explain Hall Effect"],
                        concepts: [{ title: "Uncertainty Principle", desc: "Cannot measure position and momentum simultaneously." }]
                    },
                    "Engineering Mechanics": { questions: [], concepts: [] },
                    "Basic Electrical Engineering": { questions: [], concepts: [] },
                    "Engineering Chemistry": { questions: ["Green Chemistry Principles", "Hardness of Water"], concepts: [] }
                },
                "2": {
                    "Engineering Mathematics II": { questions: [], concepts: [] },
                    "Basic Electronics Engineering": { questions: [], concepts: [] },
                    "Programming in C": { questions: ["Structure of C Program", "Pointers in C"], concepts: [] },
                    "Engineering Drawing": { questions: [], concepts: [] },
                    "Communication Skills": { questions: [], concepts: [] },
                    "Environmental Studies": { questions: [], concepts: [] }
                }
            }
        },
        "CE": {
            "2": {
                "3": {
                    "Engineering Mathematics III": { questions: [], concepts: [] },
                    "Discrete Mathematics": { questions: [], concepts: [] },
                    "Data Structures": { questions: ["Stack vs Queue", "Explain QuickSort"], concepts: [{ title: "BST", desc: "Binary Search Tree" }] },
                    "Digital Logic & Computer Architecture": { questions: [], concepts: [] },
                    "Computer Organization": { questions: [], concepts: [] }
                },
                "4": {
                    "Object Oriented Programming": { questions: ["Explain Class and Object", "Inheritance types"], concepts: [] },
                    "Microprocessor": { questions: ["8086 Architecture"], concepts: [] }
                }
            },
            "3": {
                "5": {
                    "Engineering Mathematics IV": { questions: [], concepts: [] },
                    "Database Management Systems": { questions: ["Normalization 1NF 2NF 3NF", "SQL vs NoSQL"], concepts: [] },
                    "Operating Systems": { questions: ["Process vs Thread", "Deadlock Conditions"], concepts: [] },
                    "Computer Networks": { questions: ["OSI Model Layers", "TCP vs UDP"], concepts: [] }
                },
                "6": {
                    "Software Engineering": { questions: [], concepts: [] },
                    "Theory of Computer Science": { questions: ["DFA vs NFA", "Turing Machine"], concepts: [] },
                    "Web Technology": { questions: [], concepts: [] }
                }
            },
            "4": {
                "7": {
                    "Machine Learning": { questions: ["Supervised vs Unsupervised", "Linear Regression"], concepts: [] },
                    "Artificial Intelligence": { questions: ["A* Algorithm", "Minimax Algorithm"], concepts: [] },
                    "Cloud Computing": { questions: ["IaaS PaaS SaaS", "AWS vs Azure"], concepts: [] }
                },
                "8": {
                    "Information & Network Security": { questions: [], concepts: [] },
                    "Big Data Analytics": { questions: [], concepts: [] },
                    "IoT / Blockchain (Elective)": { questions: [], concepts: [] }
                }
            }
        },
        "AIML": {
            "2": {
                "3": {
                    "Engineering Mathematics III": { questions: [], concepts: [] },
                    "Data Structures": { questions: [], concepts: [] },
                    "Discrete Mathematics": { questions: [], concepts: [] },
                    "Python Programming": { questions: ["List vs Tuple", "Pandas Basics"], concepts: [] },
                    "Digital Logic": { questions: [], concepts: [] }
                }
            },
            "3": {
                "5": {
                    "Engineering Mathematics IV": { questions: [], concepts: [] },
                    "Artificial Intelligence": { questions: [], concepts: [] },
                    "Machine Learning": { questions: [], concepts: [] },
                    "Database Management Systems": { questions: [], concepts: [] }
                },
                "6": {
                    "Big Data Analytics": { questions: [], concepts: [] }
                }
            },
            "4": {
                "7": {
                    "Deep Learning": { questions: ["CNN Architecture", "Vanishing Gradient Problem"], concepts: [] },
                    "Natural Language Processing": { questions: ["Tokenization", "BERT Model"], concepts: [] },
                    "Computer Vision": { questions: [], concepts: [] }
                },
                "8": {
                    "Cloud Computing": { questions: [], concepts: [] },
                    "Data Visualization (Elective)": { questions: [], concepts: [] }
                }
            }
        },
        "IT": {
            "2": {
                "3": {
                    "Engineering Mathematics III": { questions: [], concepts: [] },
                    "Data Structures": { questions: [], concepts: [] },
                    "Digital Logic": { questions: [], concepts: [] },
                    "Computer Organization": { questions: [], concepts: [] }
                },
                "4": {
                    "Object Oriented Programming": { questions: [], concepts: [] },
                    "Database Management Systems": { questions: [], concepts: [] }
                }
            },
            "3": {
                "5": {
                    "Engineering Mathematics IV": { questions: [], concepts: [] },
                    "Operating Systems": { questions: [], concepts: [] },
                    "Computer Networks": { questions: [], concepts: [] },
                    "Software Engineering": { questions: [], concepts: [] }
                },
                "6": {
                    "Web Technology": { questions: [], concepts: [] },
                    "Data Warehousing & Mining": { questions: [], concepts: [] }
                }
            },
            "4": {
                "7": {
                    "Artificial Intelligence": { questions: [], concepts: [] },
                    "Machine Learning": { questions: [], concepts: [] },
                    "Cloud Computing": { questions: [], concepts: [] }
                },
                "8": {
                    "Information Security": { questions: [], concepts: [] },
                    "Big Data Analytics": { questions: [], concepts: [] },
                    "Mobile Computing (Elective)": { questions: [], concepts: [] }
                }
            }
        },
        "EXTC": {
            "2": {
                "3": {
                    "Engineering Mathematics III": { questions: [], concepts: [] },
                    "Network Theory": { questions: ["Kirchhoff's Laws", "Thevenin's Theorem"], concepts: [] },
                    "Electronic Devices & Circuits": { questions: ["BJT Biasing", "MOSFET Characteristics"], concepts: [] },
                    "Digital Electronics": { questions: [], concepts: [] },
                    "Signals & Systems": { questions: ["Fourier Transform"], concepts: [] }
                }
            },
            "3": {
                "5": {
                    "Engineering Mathematics IV": { questions: [], concepts: [] },
                    "Analog Communication": { questions: ["AM vs FM", "Superheterodyne Receiver"], concepts: [] },
                    "Digital Communication": { questions: [], concepts: [] },
                    "Control Systems": { questions: ["PID Controller"], concepts: [] }
                },
                "6": {
                    "Microcontrollers": { questions: ["8051 Architecture"], concepts: [] },
                    "Electromagnetic Engineering": { questions: ["Maxwell's Equations"], concepts: [] }
                }
            },
            "4": {
                "7": {
                    "Wireless Communication": { questions: ["GSM Architecture"], concepts: [] },
                    "VLSI Design": { questions: ["CMOS Inverter"], concepts: [] },
                    "Embedded Systems": { questions: ["RTOS"], concepts: [] }
                },
                "8": {
                    "Microwave Engineering": { questions: [], concepts: [] },
                    "Optical Communication": { questions: [], concepts: [] },
                    "IoT (Elective)": { questions: [], concepts: [] }
                }
            }
        },
        "Electrical": {
            "2": {
                "3": {
                    "Engineering Mathematics III": { questions: [], concepts: [] },
                    "Network Theory": { questions: [], concepts: [] },
                    "Electrical Machines I": { questions: ["Transformer EMF Equation"], concepts: [] }
                },
                "4": {
                    "Measurements & Instrumentation": { questions: ["Wheatstone Bridge"], concepts: [] },
                    "Analog Electronics": { questions: [], concepts: [] }
                }
            },
            "3": {
                "5": {
                    "Engineering Mathematics IV": { questions: [], concepts: [] },
                    "Electrical Machines II": { questions: ["Induction Motor Working"], concepts: [] },
                    "Power Systems I": { questions: ["Transmission Line Parameters"], concepts: [] }
                },
                "6": {
                    "Control Systems": { questions: [], concepts: [] },
                    "Power Electronics": { questions: ["SCR Characteristics"], concepts: [] }
                }
            },
            "4": {
                "7": {
                    "Power Systems II": { questions: [], concepts: [] },
                    "Switchgear & Protection": { questions: ["Circuit Breakers"], concepts: [] }
                },
                "8": {
                    "Renewable Energy Systems": { questions: ["Solar PV Cell"], concepts: [] },
                    "Smart Grid (Elective)": { questions: [], concepts: [] },
                    "Electric Vehicles (Elective)": { questions: [], concepts: [] }
                }
            }
        },
        "Civil": {
            "2": {
                "3": {
                    "Engineering Mathematics III": { questions: [], concepts: [] },
                    "Strength of Materials": { questions: ["Stress Strain Curve"], concepts: [] },
                    "Structural Analysis I": { questions: [], concepts: [] },
                    "Geotechnical Engineering I": { questions: [], concepts: [] },
                    "Surveying": { questions: ["Leveling Methods"], concepts: [] }
                }
            },
            "3": {
                "5": {
                    "Engineering Mathematics IV": { questions: [], concepts: [] },
                    "Structural Analysis II": { questions: [], concepts: [] },
                    "Design of RCC Structures": { questions: ["Limit State Method"], concepts: [] }
                },
                "6": {
                    "Transportation Engineering": { questions: ["Highway Alignment"], concepts: [] },
                    "Environmental Engineering": { questions: ["Water Treatment Process"], concepts: [] }
                }
            },
            "4": {
                "7": {
                    "Design of Steel Structures": { questions: [], concepts: [] },
                    "Construction Planning & Management": { questions: ["PERT vs CPM"], concepts: [] }
                },
                "8": {
                    "Water Resources Engineering": { questions: [], concepts: [] },
                    "Earthquake Engineering (Elective)": { questions: [], concepts: [] }
                }
            }
        },
        "Mechanical": {
            "2": {
                "3": {
                    "Engineering Mathematics III": { questions: [], concepts: [] },
                    "Strength of Materials": { questions: ["SFD and BMD"], concepts: [] },
                    "Applied Thermodynamics": { questions: ["Laws of Thermodynamics"], concepts: [] },
                    "Fluid Mechanics": { questions: ["Bernoulli's Equation"], concepts: [] },
                    "Manufacturing Processes": { questions: [], concepts: [] }
                }
            },
            "3": {
                "5": {
                    "Engineering Mathematics IV": { questions: [], concepts: [] },
                    "Machine Design I": { questions: [], concepts: [] },
                    "Heat Transfer": { questions: ["Conduction Convection Radiation"], concepts: [] }
                },
                "6": {
                    "Dynamics of Machinery": { questions: [], concepts: [] },
                    "Mechatronics": { questions: ["Sensors and Actuators"], concepts: [] },
                    "CAD/CAM": { questions: [], concepts: [] }
                }
            },
            "4": {
                "7": {
                    "Machine Design II": { questions: [], concepts: [] },
                    "Refrigeration & Air Conditioning": { questions: ["Vapor Compression Cycle"], concepts: [] },
                    "Power Engineering": { questions: [], concepts: [] }
                },
                "8": {
                    "Industrial Engineering": { questions: ["Inventory Control"], concepts: [] },
                    "Automobile Engineering (Elective)": { questions: [], concepts: [] }
                }
            }
        }
    }
};
