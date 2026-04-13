import React from 'react';
import { Star, User } from 'lucide-react';

interface ReviewCardProps {
  review: {
    id: number;
    rating: number;
    comment: string;
    user_name: string;
    created_at: string;
    user?: {
      full_name?: string;
      name?: string;
    };
  };
}

const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-start space-x-3">
        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
          <User className="w-5 h-5 text-gray-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h4 className="font-medium font-poppins text-gray-900">
              {review.user?.full_name || review.user?.name || review.user_name}
            </h4>
            <div className="flex items-center font-poppins">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < review.rating
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-2 font-poppins">{review.comment}</p>
          <p className="text-xs text-gray-500 font-poppins">{formatDate(review.created_at)}</p>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;