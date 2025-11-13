const Button = ({ children, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="bg-blue-500 text-white px-6 py-3 rounded-lg w-full font-medium hover:bg-blue-600 transition-colors"
    >
      {children}
    </button>
  );
};

export default Button;
