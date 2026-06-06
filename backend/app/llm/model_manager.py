import os
import sys


def _setup_dll_directories():
    """
    On Windows, register directories containing CUDA runtime DLLs (e.g. from
    pip nvidia-* packages) and pre-load llama_cpp's DLLs to bypass winmode issues.
    """
    if sys.platform != "win32":
        return

    import importlib.util
    import ctypes

    # 1. Find llama_cpp package directory
    spec = importlib.util.find_spec("llama_cpp")
    if not spec or not spec.origin:
        return

    llama_cpp_dir = os.path.dirname(spec.origin)
    lib_dir = os.path.join(llama_cpp_dir, "lib")
    if not os.path.isdir(lib_dir):
        return

    dirs_to_add = [lib_dir]

    # 2. Find any nvidia package bin directories (which contain CUDA runtime DLLs)
    # Typically in site-packages/nvidia/
    site_packages = os.path.dirname(llama_cpp_dir)
    nvidia_dir = os.path.join(site_packages, "nvidia")
    if os.path.isdir(nvidia_dir):
        for root, dirs, files in os.walk(nvidia_dir):
            if os.path.basename(root) == "bin":
                dirs_to_add.append(root)

    # Register all directories
    for d in dirs_to_add:
        try:
            os.add_dll_directory(d)
        except OSError:
            pass

    # 3. Pre-load all DLLs in llama_cpp/lib using default winmode to avoid dependency loading errors
    # due to llama-cpp-python's internal use of winmode=0x100 (which ignores os.add_dll_directory).
    for f in os.listdir(lib_dir):
        if f.endswith(".dll"):
            dll_path = os.path.join(lib_dir, f)
            try:
                ctypes.CDLL(dll_path)
            except Exception:
                pass


_setup_dll_directories()


class ModelManager:
    """
    Singleton that manages the lifecycle of a single llama-cpp-python Llama
    instance. Ensures only one GGUF model is loaded into memory at any time.
    """

    _instance = None
    _current_model = None       # Llama instance
    _current_model_id = None    # int — database ID of the loaded model
    _current_model_path = None  # str — filesystem path of the loaded GGUF
    _current_model_gpu_layers = None
    _current_model_context_length = None
    _current_model_chat_format = None

    @classmethod
    def get_instance(cls) -> "ModelManager":
        """Return the global ModelManager singleton, creating it if needed."""
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def load_model(self, model_config: dict):
        """
        Load a GGUF model described by *model_config*.

        If the model with the same ID and same configuration is already loaded,
        the existing Llama instance is returned immediately. Otherwise the
        previous model (if any) is freed and the new one is loaded from disk.

        Parameters
        ----------
        model_config : dict
            Must contain keys: id, file_path, context_length, gpu_layers,
            and optionally chat_format.

        Returns
        -------
        Llama
            The loaded llama-cpp-python model instance.

        Raises
        ------
        FileNotFoundError
            If the GGUF file does not exist on disk.
        """
        if (
            self._current_model_id == model_config["id"]
            and self._current_model_path == model_config["file_path"]
            and self._current_model_gpu_layers == model_config["gpu_layers"]
            and self._current_model_context_length == model_config["context_length"]
            and self._current_model_chat_format == model_config.get("chat_format", "chatml")
        ):
            return self._current_model

        # Unload any previously loaded model
        self.unload()

        # Validate the GGUF file exists
        file_path = model_config["file_path"]
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"GGUF file not found: {file_path}")

        # Load the new model via llama-cpp-python
        from llama_cpp import Llama

        self._current_model = Llama(
            model_path=file_path,
            n_ctx=model_config["context_length"],
            n_gpu_layers=model_config["gpu_layers"],
            chat_format=model_config.get("chat_format", "chatml"),
            verbose=False,
        )
        self._current_model_id = model_config["id"]
        self._current_model_path = file_path
        self._current_model_gpu_layers = model_config["gpu_layers"]
        self._current_model_context_length = model_config["context_length"]
        self._current_model_chat_format = model_config.get("chat_format", "chatml")
        return self._current_model

    def get_current_model(self):
        """Return the currently loaded Llama instance, or None."""
        return self._current_model

    def unload(self):
        """Free the currently loaded model and reset tracking state."""
        if self._current_model is not None:
            del self._current_model
            self._current_model = None
            self._current_model_id = None
            self._current_model_path = None
            self._current_model_gpu_layers = None
            self._current_model_context_length = None
            self._current_model_chat_format = None
