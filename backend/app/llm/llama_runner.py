"""
llama_runner.py - High-level inference helper for LocalPersona AI.

Builds the message list (system prompt + conversation history), loads the
appropriate model via ModelManager, and returns the assistant's reply text.
"""

from .model_manager import ModelManager


def generate_response(model_config: dict, system_prompt: str, messages: list[dict]) -> str:
    """
    Generate an AI response using llama-cpp-python.

    Parameters
    ----------
    model_config : dict
        Full model configuration dict (from the models table).
    system_prompt : str
        The character's system prompt to prepend.
    messages : list[dict]
        Previous conversation messages, each with 'role' and 'content' keys.

    Returns
    -------
    str
        The generated assistant reply text.
    """
    manager = ModelManager.get_instance()
    llm = manager.load_model(model_config)

    # Build the full message list with the system prompt at the front
    formatted_messages = [
        {"role": "system", "content": system_prompt}
    ]
    for msg in messages:
        formatted_messages.append({"role": msg["role"], "content": msg["content"]})

    # Run inference
    response = llm.create_chat_completion(
        messages=formatted_messages,
        temperature=model_config.get("temperature", 0.7),
        max_tokens=1024,
    )

    return response["choices"][0]["message"]["content"]


def generate_stream(model_config: dict, system_prompt: str, messages: list[dict]):
    """
    Generate a streaming AI response using llama-cpp-python.

    Yields
    ------
    str
        Chunks of the generated assistant reply text.
    """
    manager = ModelManager.get_instance()
    llm = manager.load_model(model_config)

    formatted_messages = [
        {"role": "system", "content": system_prompt}
    ]
    for msg in messages:
        formatted_messages.append({"role": msg["role"], "content": msg["content"]})

    # Run inference with stream=True
    stream = llm.create_chat_completion(
        messages=formatted_messages,
        temperature=model_config.get("temperature", 0.7),
        max_tokens=1024,
        stream=True,
    )

    for chunk in stream:
        delta = chunk["choices"][0]["delta"]
        if "content" in delta:
            yield delta["content"]
