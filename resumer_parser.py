def load_text(file_path):
    with open(file_path, "r") as f:
        return f.read().lower()
# resumer_parser.py

import re
import docx
import PyPDF2
import logging
from typing import Dict, List, Optional, Union

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# -----------------------------
# 1. Extract text from PDF
# -----------------------------
def extract_text_from_pdf(file_path):
    text = ""
    try:
        with open(file_path, "rb") as file:
            reader = PyPDF2.PdfReader(file)
            for page in reader.pages:
                text += page.extract_text() or ""
    except Exception as e:
        print("Error reading PDF:", e)
    return text


# -----------------------------
# 2. Extract text from DOCX
# -----------------------------
def extract_text_from_docx(file_path):
    text = ""
    try:
        doc = docx.Document(file_path)
        for para in doc.paragraphs:
            text += para.text + "\n"
    except Exception as e:
        print("Error reading DOCX:", e)
    return text


# -----------------------------
# 3. Extract Email
# -----------------------------
def extract_email(text):
    emails = re.findall(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
    return emails[0] if emails else None


# -----------------------------
# 4. Extract Phone Number
# -----------------------------
def extract_phone(text):
    phones = re.findall(r"\b\d{10}\b", text)
    return phones[0] if phones else None


# -----------------------------
# 5. Extract Skills
# -----------------------------
def extract_skills(text):
    skills_db = [
        "python", "java", "c++", "javascript", "react", "node",
        "machine learning", "deep learning", "nlp",
        "html", "css", "sql", "mongodb", "tensorflow"
    ]

    text = text.lower()
    found_skills = []

    for skill in skills_db:
        if skill in text:
            found_skills.append(skill)

    return found_skills


# -----------------------------
# 7. Extract Name (NEW)
# -----------------------------
def extract_name(text: str) -> Optional[str]:
    """
    Extract candidate name from resume text.
    Looks for patterns typically found in resume headers.
    """
    lines = text.strip().split('\n')[:10]  # Check first 10 lines

    for line in lines:
        line = line.strip()
        # Skip empty lines or lines that are clearly not names
        if not line or len(line) < 2 or line.isupper() and len(line) > 50:
            continue

        # Look for name-like patterns (2-3 words, title case)
        words = line.split()
        if 1 <= len(words) <= 4:
            # Check if it looks like a name (not all caps, not email, etc.)
            if not any(char.isdigit() for char in line) and '@' not in line:
                # Check for title case or proper capitalization
                if any(word[0].isupper() for word in words if word):
                    return line.title()

    return None


# -----------------------------
# 8. Extract Experience (NEW)
# -----------------------------
def extract_experience(text: str) -> List[str]:
    """
    Extract work experience entries from resume text.
    """
    experience_keywords = [
        'experience', 'work experience', 'employment', 'professional experience',
        'work history', 'career history', 'employment history'
    ]

    lines = text.lower().split('\n')
    experience_lines = []
    in_experience_section = False

    for line in lines:
        line = line.strip()
        if not line:
            continue

        # Check if we're entering experience section
        if any(keyword in line for keyword in experience_keywords):
            in_experience_section = True
            continue

        # Extract lines that look like job entries
        if in_experience_section:
            # Look for lines with job titles, company names, or dates
            if (len(line) > 10 and
                (re.search(r'\b(20\d{2}|19\d{2})\b', line) or  # Years
                 any(word in line for word in ['engineer', 'developer', 'manager', 'analyst', 'specialist', 'consultant', 'director']))):
                experience_lines.append(line.title())
                if len(experience_lines) >= 5:  # Limit to 5 entries
                    break

    return experience_lines


# -----------------------------
# 9. Extract Education (NEW)
# -----------------------------
def extract_education(text: str) -> List[str]:
    """
    Extract education information from resume text.
    """
    education_keywords = [
        'education', 'academic background', 'qualifications', 'degrees',
        'university', 'college', 'school', 'institute'
    ]

    lines = text.lower().split('\n')
    education_lines = []
    in_education_section = False

    for line in lines:
        line = line.strip()
        if not line:
            continue

        # Check if we're entering education section
        if any(keyword in line for keyword in education_keywords):
            in_education_section = True
            continue

        # Extract education-related lines
        if in_education_section:
            if (len(line) > 5 and
                any(degree in line for degree in ['bachelor', 'master', 'phd', 'bs', 'ms', 'ba', 'ma', 'mba', 'associate'])):
                education_lines.append(line.title())
                if len(education_lines) >= 3:  # Limit to 3 entries
                    break

    return education_lines


# -----------------------------
# 10. Validate File Format (NEW)
# -----------------------------
def validate_file_format(file_path: str) -> bool:
    """
    Validate if the file format is supported.
    """
    supported_formats = ['.pdf', '.docx', '.txt']
    return any(file_path.lower().endswith(fmt) for fmt in supported_formats)


# -----------------------------
# 11. Enhanced Skills Extraction (NEW)
# -----------------------------
def extract_skills_enhanced(text: str) -> Dict[str, List[str]]:
    """
    Enhanced skills extraction with categorization.
    """
    skills_categories = {
        'programming_languages': [
            'python', 'java', 'c++', 'javascript', 'typescript', 'ruby', 'php', 'go', 'rust',
            'c#', 'scala', 'kotlin', 'swift', 'r', 'matlab'
        ],
        'web_technologies': [
            'html', 'css', 'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
            'spring', 'asp.net', 'jquery', 'bootstrap', 'sass', 'less'
        ],
        'databases': [
            'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'cassandra', 'oracle',
            'sqlite', 'elasticsearch', 'dynamodb'
        ],
        'cloud_platforms': [
            'aws', 'azure', 'gcp', 'heroku', 'digitalocean', 'docker', 'kubernetes',
            'terraform', 'jenkins', 'circleci', 'github actions'
        ],
        'ml_ai': [
            'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras',
            'scikit-learn', 'pandas', 'numpy', 'nlp', 'computer vision', 'opencv'
        ],
        'soft_skills': [
            'leadership', 'communication', 'teamwork', 'problem solving', 'project management',
            'agile', 'scrum', 'kanban'
        ]
    }

    text_lower = text.lower()
    found_skills = {}

    for category, skills in skills_categories.items():
        category_skills = [skill for skill in skills if skill in text_lower]
        if category_skills:
            found_skills[category] = category_skills

    return found_skills


# -----------------------------
# 6. Main Parser Function (ENHANCED)
# -----------------------------
def parse_resume(file_path: str) -> Union[Dict, str]:
    """
    Parse resume from file and extract structured information.

    Args:
        file_path (str): Path to the resume file (.pdf, .docx, or .txt)

    Returns:
        Union[Dict, str]: Dictionary with extracted data or error message
    """
    try:
        # Validate file format
        if not validate_file_format(file_path):
            return "Unsupported file format. Supported formats: .pdf, .docx, .txt"

        # Check file type and extract text
        if file_path.endswith(".pdf"):
            text = extract_text_from_pdf(file_path)
        elif file_path.endswith(".docx"):
            text = extract_text_from_docx(file_path)
        elif file_path.endswith(".txt"):
            with open(file_path, 'r', encoding='utf-8') as f:
                text = f.read()
        else:
            return "Unsupported file format"

        if not text or not text.strip():
            return "No text extracted. Check file."

        # Extract all data using enhanced functions
        data = {
            "name": extract_name(text),
            "email": extract_email(text),
            "phone": extract_phone(text),
            "skills": extract_skills(text),  # Basic skills list
            "skills_categorized": extract_skills_enhanced(text),  # Enhanced categorized skills
            "experience": extract_experience(text),
            "education": extract_education(text),
            "full_text": text.strip()
        }

        logger.info(f"Successfully parsed resume: {file_path}")
        return data

    except FileNotFoundError:
        error_msg = f"File not found: {file_path}"
        logger.error(error_msg)
        return error_msg
    except Exception as e:
        error_msg = f"Error parsing resume: {str(e)}"
        logger.error(error_msg)
        return error_msg


# -----------------------------
# 12. Batch Processing Function (NEW)
# -----------------------------
def parse_multiple_resumes(file_paths: List[str]) -> List[Dict]:
    """
    Parse multiple resume files and return results.

    Args:
        file_paths (List[str]): List of file paths to resume files

    Returns:
        List[Dict]: List of parsed resume data dictionaries
    """
    results = []
    for file_path in file_paths:
        result = parse_resume(file_path)
        if isinstance(result, dict):
            result['file_path'] = file_path
            results.append(result)
        else:
            # If parsing failed, add error entry
            results.append({
                'file_path': file_path,
                'error': result
            })

    return results


# -----------------------------
# 13. Resume Summary Function (NEW)
# -----------------------------
def generate_resume_summary(parsed_data: Dict) -> str:
    """
    Generate a concise summary of parsed resume data.

    Args:
        parsed_data (Dict): Parsed resume data from parse_resume()

    Returns:
        str: Formatted summary string
    """
    if not isinstance(parsed_data, dict) or 'error' in parsed_data:
        return "Unable to generate summary: Invalid or failed parsing data"

    summary_parts = []

    if parsed_data.get('name'):
        summary_parts.append(f"Name: {parsed_data['name']}")

    if parsed_data.get('email'):
        summary_parts.append(f"Email: {parsed_data['email']}")

    if parsed_data.get('phone'):
        summary_parts.append(f"Phone: {parsed_data['phone']}")

    if parsed_data.get('skills') and len(parsed_data['skills']) > 0:
        skills_str = ", ".join(parsed_data['skills'][:5])  # Show first 5 skills
        if len(parsed_data['skills']) > 5:
            skills_str += f" (+{len(parsed_data['skills']) - 5} more)"
        summary_parts.append(f"Key Skills: {skills_str}")

    if parsed_data.get('experience') and len(parsed_data['experience']) > 0:
        exp_count = len(parsed_data['experience'])
        summary_parts.append(f"Experience: {exp_count} position{'s' if exp_count != 1 else ''} found")

    if parsed_data.get('education') and len(parsed_data['education']) > 0:
        edu_str = "; ".join(parsed_data['education'])
        summary_parts.append(f"Education: {edu_str}")

    return " | ".join(summary_parts) if summary_parts else "No structured data extracted"


# -----------------------------
# 7. Test (MAIN)
# -----------------------------
if __name__ == "__main__":

    # ⚠️ Make sure this file exists in your folder
    file = "resume.pdf"
# 7. Test (FIXED)
# -----------------------------
if __name__ == "__main__":

    file = "resume.pdf"   # ⚠️ Make sure this file exists in your folder

    result = parse_resume(file)

    print("\nParsed Resume Data:")
    print(result)
