import Layout from "@/components/layout";
import { useUserAuth } from "@/context/userAuthContext";
import { DocumentResponse, Post, ProfileResponse } from "@/types";
import avatar from "@/assets/images/avatar.png";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Edit2Icon, HeartIcon, ImageOffIcon } from "lucide-react";
import { getPostByUserId } from "@/repository/post.service";
import { useNavigate } from "react-router-dom";
import { getUserProfile } from "@/repository/user.service";

interface IProfileProps {}

const Profile: React.FunctionComponent<IProfileProps> = () => {
  const { user } = useUserAuth();
  const navigate = useNavigate();

  const initialUserInfo: ProfileResponse = {
    id: "",
    userId: user?.uid,
    userBio: "Please update your bio...",
    photoURL: user?.photoURL || "",
    displayName: user?.displayName || "Guest_user",
  };

  const [userInfo, setUserInfo] = React.useState<ProfileResponse>(initialUserInfo);
  const [data, setData] = React.useState<DocumentResponse[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);

  // ✅ Fetch posts
  const getAllPost = async (id: string) => {
    try {
      const querySnapshot = await getPostByUserId(id);
      const tempArr: DocumentResponse[] = [];
      if (querySnapshot.size > 0) {
        querySnapshot.forEach((doc) => {
          const data = doc.data() as Post;
          // Only push if photos exist
          if (data.photos && data.photos.length > 0) {
            tempArr.push({
              id: doc.id,
              ...data,
            });
          }
        });
        setData(tempArr);
      } else {
        console.log("No posts found for this user.");
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Render posts safely
  const renderPosts = () => {
    if (data.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center text-gray-500 py-10">
          <ImageOffIcon className="w-10 h-10 mb-3" />
          <p>No posts yet</p>
        </div>
      );
    }

    return data.map((item) => {
      const imageUrl = item.photos?.[0]?.cdnUrl
        ? `${item.photos[0].cdnUrl}/-/progressive/yes/-/scale_crop/300x300/center/`
        : avatar;

      return (
        <div
          key={item.id}
          className="relative group overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-all duration-300"
        >
          <div className="absolute inset-0 flex flex-col justify-center items-center bg-black bg-opacity-0 group-hover:bg-opacity-70 transition-all duration-300">
            <HeartIcon className="hidden group-hover:block fill-white mb-1" />
            <div className="hidden group-hover:block text-white text-sm">
              {item.likes ?? 0} likes
            </div>
          </div>
          <img
            src={imageUrl}
            alt="post"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        </div>
      );
    });
  };

  // ✅ Fetch user profile
  const getUserProfileInfo = async (userId: string) => {
    try {
      const profileData: ProfileResponse = (await getUserProfile(userId)) || {};
      if (profileData.displayName) {
        setUserInfo(profileData);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  React.useEffect(() => {
    if (user?.uid) {
      getAllPost(user.uid);
      getUserProfileInfo(user.uid);
    }
  }, [user]);

  const editProfile = () => {
    navigate("/edit-profile", { state: userInfo });
  };

  return (
    <Layout>
      <div className="flex justify-center p-6">
        <div className="border border-gray-300 bg-white rounded-xl shadow-md max-w-3xl w-full overflow-hidden">
          <h3 className="bg-slate-800 text-white text-center text-lg font-semibold p-3">
            Profile
          </h3>

          {/* === User Info === */}
          <div className="p-8 pb-4 border-b border-gray-200">
            <div className="flex flex-row items-center pb-4 mb-2 border-b border-gray-100">
              <img
                src={userInfo.photoURL || avatar}
                alt="avatar"
                className="w-28 h-28 rounded-full border-2 border-slate-800 object-cover mr-4"
              />
              <div>
                <div className="text-2xl font-semibold text-slate-800">
                  {userInfo.displayName}
                </div>
                <div className="text-gray-500">{user?.email}</div>
              </div>
            </div>

            <div className="text-gray-700 mb-4">
              {userInfo.userBio || "Please update your bio..."}
            </div>

            <Button onClick={editProfile} className="flex items-center">
              <Edit2Icon className="mr-2 h-4 w-4" /> Edit Profile
            </Button>
          </div>

          {/* === User Posts === */}
          <div className="p-8">
            <h2 className="text-lg font-semibold mb-5">My Posts</h2>

            {loading ? (
              <div className="text-center text-gray-500 py-10 animate-pulse">
                Loading posts...
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {renderPosts()}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
