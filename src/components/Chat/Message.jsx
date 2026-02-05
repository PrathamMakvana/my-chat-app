import { format } from "date-fns";
import { FiCheck, FiCheckCircle } from "react-icons/fi";

const Message = ({ message, isOwnMessage, senderName }) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return format(date, "HH:mm");
    } catch {
      return "";
    }
  };

  return (
    <div
      className={`flex ${isOwnMessage ? "justify-end" : "justify-start"} mb-4`}
    >
      <div className={`max-w-[70%] ${isOwnMessage ? "order-2" : "order-1"}`}>
        {!isOwnMessage && (
          <div className="text-xs text-gray-500 mb-1 ml-1">{senderName}</div>
        )}

        <div className="flex items-end space-x-2">
          {!isOwnMessage && (
            <div className="flex-shrink-0 w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center order-1">
              <span className="text-primary-600 font-semibold text-sm">
                {senderName?.[0]?.toUpperCase() || "U"}
              </span>
            </div>
          )}

          <div
            className={`rounded-2xl px-4 py-2 ${
              isOwnMessage
                ? "bg-primary-600 text-white rounded-br-none order-2"
                : "bg-gray-200 text-gray-900 rounded-bl-none order-2"
            }`}
          >
            <p className="text-sm md:text-base break-words">{message.text}</p>

            <div
              className={`flex items-center justify-end mt-1 ${isOwnMessage ? "text-primary-200" : "text-gray-500"}`}
            >
              <span className="text-xs mr-1">
                {formatTime(message.timestamp)}
              </span>

              {isOwnMessage && (
                <span className="text-xs">
                  {message.read ? (
                    <FiCheckCircle className="inline" size={14} />
                  ) : (
                    <FiCheck className="inline" size={14} />
                  )}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Message;
