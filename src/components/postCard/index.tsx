import { useUserAuth } from "@/context/userAuthContext";
import { DocumentResponse } from "@/types";
import * as React from "react";
import avatar from "@/assets/images/avatar.png";
import image2 from "@/assets/images/image2.jpg"; // fallback post image
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { HeartIcon, MessageCircle, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { updateLikesOnPost } from "@/repository/post.service";

interface IPostCardProps {
  data?: DocumentResponse; // ✅ optional to prevent crashes
}

const PostCard: React.FC<IPostCardProps> = ({ data }) => {
  const { user } = useUserAuth();

  // ✅ Handle empty or invalid data gracefully
  if (!data) {
    return (
      <Card className="p-6 text-center text-gray-400">
        <ImageOff className="mx-auto mb-2 w-10 h-10" />
        <p>No post data available</p>
      </Card>
    );
  }

  // ✅ Initialize likes info safely
  const [likesInfo, setLikesInfo] = React.useState<{
    likes: number;
    isLike: boolean;
  }>({
    likes: data.likes ?? 0,
    isLike: Array.isArray(data.userlikes)
      ? data.userlikes.includes(user?.uid || "")
      : false,
  });

  // ✅ Like/unlike handler
  const updateLike = async (isVal: boolean) => {
    if (!user?.uid) return; // user must be logged in

    const newLikesCount = isVal
      ? likesInfo.likes + 1
      : Math.max(likesInfo.likes - 1, 0); // prevent negatives

    const updatedUserLikes = [...(data.userlikes || [])];

    if (isVal) {
      if (!updatedUserLikes.includes(user.uid)) {
        updatedUserLikes.push(user.uid);
      }
    } else {
      const index = updatedUserLikes.indexOf(user.uid);
      if (index !== -1) {
        updatedUserLikes.splice(index, 1);
      }
    }

    // Update UI instantly
    setLikesInfo({ likes: newLikesCount, isLike: !likesInfo.isLike });

    // ✅ Safe Firestore update
    try {
      await updateLikesOnPost(data.id!, updatedUserLikes, newLikesCount);
    } catch (err) {
      console.error("Error updating likes:", err);
    }
  };

  // ✅ Determine post image safely
  const postImage =
    data.photos && data.photos.length > 0 && data.photos[0]?.cdnUrl
      ? `${data.photos[0].cdnUrl}/-/progressive/yes/-/scale_crop/500x500/center/`
      : image2; // fallback

  return (
    <Card className="mb-6 shadow-md hover:shadow-xl transition-all duration-300 rounded-xl overflow-hidden border border-gray-200 bg-white">
      {/* === Post Header === */}
      <CardHeader className="flex flex-col p-3 border-b bg-gray-50">
        <CardTitle className="text-sm text-center flex justify-start items-center">
          <span className="mr-3">
            <img
              src={data.photoURL || avatar}
              alt="user avatar"
              className="w-10 h-10 rounded-full border-2 border-slate-800 object-cover"
              onError={(e) => ((e.currentTarget.src = avatar))}
            />
          </span>
          <span className="font-semibold text-slate-800">
            {data.username || "Unknown User"}
          </span>
        </CardTitle>
      </CardHeader>

      {/* === Post Image === */}
      <CardContent className="p-0 relative bg-gray-100">
        {data.photos && data.photos.length > 0 && data.photos[0]?.cdnUrl ? (
          <img
            src={postImage}
            alt="post"
            className="w-full h-auto object-cover transition-transform duration-500 hover:scale-105"
            onError={(e) => ((e.currentTarget.src = image2))}
          />
        ) : (
          <div className="flex flex-col justify-center items-center h-64 text-gray-400">
            <ImageOff className="w-12 h-12 mb-2" />
            <p>No image available</p>
          </div>
        )}
      </CardContent>

      {/* === Post Footer === */}
      <CardFooter className="flex flex-col p-4">
        <div className="flex justify-between items-center w-full mb-3">
          <HeartIcon
            className={cn(
              "w-6 h-6 cursor-pointer transition-transform duration-200 hover:scale-110",
              likesInfo.isLike
                ? "fill-red-500 text-red-500"
                : "text-gray-500 hover:text-red-400"
            )}
            onClick={() => updateLike(!likesInfo.isLike)}
          />
          <MessageCircle className="w-6 h-6 text-gray-500 cursor-pointer hover:text-blue-500" />
        </div>

        <div className="w-full text-sm font-medium text-gray-700 mb-1">
          {likesInfo.likes} {likesInfo.likes === 1 ? "like" : "likes"}
        </div>
        <div className="w-full text-sm text-gray-800">
          <span className="font-semibold">
            {data.username || "Unknown"}:
          </span>{" "}
          {data.caption || "No caption provided."}
        </div>
      </CardFooter>
    </Card>
  );
};

export default PostCard;
