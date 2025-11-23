from django.conf import settings
import requests
import json


def get_gemini_response(user_message: str) -> str:
    """
    Get AI response using OpenRouter API.
    Uses a compatible model (defaults to a good general-purpose model).
    """
    api_key = settings.OPENROUTER_API_KEY
    
    if not api_key:
        return "Error: API key not configured. Please set OPENROUTER_API_KEY in your environment."
    
    # OpenRouter API endpoint
    url = "https://openrouter.ai/api/v1/chat/completions"
    
    # Try multiple models in order of preference
    models_to_try = [
        "google/gemini-2.0-flash-exp:free",
        "google/gemini-flash-1.5",
        "google/gemini-pro",
        "meta-llama/llama-3.2-3b-instruct:free",
        "openai/gpt-3.5-turbo",
    ]
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:8000",
        "X-Title": "DonAI Chatbot",
    }
    
    system_prompt = "You are DonAI, an AI-friendly assistant chatbot. Be concise, helpful, and kind."
    
    # Try each model until one works
    last_error = None
    for model in models_to_try:
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ],
            "temperature": 0.7,
            "max_tokens": 1000,
        }
        
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            
            # If successful, return the response
            if response.status_code == 200:
                data = response.json()
                
                # Extract the response text
                if 'choices' in data and len(data['choices']) > 0:
                    message = data['choices'][0].get('message', {})
                    content = message.get('content', '')
                    if content:
                        return content.strip()
            
            # If not 200, get error details
            try:
                error_data = response.json()
                error_info = error_data.get('error', {})
                last_error = error_info.get('message', f"HTTP {response.status_code}: {response.text[:200]}")
            except:
                last_error = f"HTTP {response.status_code}: {response.text[:200]}"
            
            # If it's a 401 or 403, don't try other models (auth issue)
            if response.status_code in [401, 403]:
                break
                
        except requests.exceptions.RequestException as e:
            last_error = f"Request failed: {str(e)}"
            continue
        except Exception as e:
            last_error = f"Unexpected error: {str(e)}"
            continue
    
    # If we get here, all models failed
    return f"Error: Could not connect to AI service. Last error: {last_error or 'Unknown error'}"
