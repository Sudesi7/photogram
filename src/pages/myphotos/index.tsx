import Layout from "@/components/layout";
import { useUserAuth } from "@/context/userAuthContext";
import { getPostByUserId } from "@/repository/post.service";
import { DocumentResponse, Post } from "@/types";
import { HeartIcon, ImageOff } from "lucide-react";
import * as React from "react";
import fallbackImage from "@/assets/images/image2.jpg"; // Fallback image if no photos

interface IMyPhotosProps {}

const MyPhotos: React.FunctionComponent<IMyPhotosProps> = () => {
  const { user } = useUserAuth();
  const [data, setData] = React.useState<DocumentResponse[]>([]);
  const [loading, setLoading] = React.useState(true);

  const getAllPost = async (id: string) => {
    try {
      const querySnapshot = await getPostByUserId(id);
      const tempArr: DocumentResponse[] = [];

      if (querySnapshot.size > 0) {
        querySnapshot.forEach((doc) => {
          const postData = doc.data() as Post;
          const responseObj: DocumentResponse = {
            id: doc.id,
            ...postData,
          };
          tempArr.push(responseObj);
        });
        setData(tempArr);
      } else {
        console.log("No posts found for this user");
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (user) {
      getAllPost(user.uid);
    }
  }, [user]);

  const renderPost = () => {
    if (data.length === 0) {
      return (
        <div className="col-span-full text-center text-gray-500">
          No photos uploaded yet 📷
        </div>
      );
    }

    return data.map((item) => {
      const photoUrl =
        item.photos && item.photos.length > 0
          ? `${item.photos[0].cdnUrl}/-/progressive/yes/-/scale_crop/300x300/center/`
          : fallbackImage;

      return (
        <div
          key={item.id}
          className="relative group rounded overflow-hidden shadow hover:shadow-lg transition-all duration-200"
        >
          {/* Overlay on hover */}
          <div className="absolute transition-all duration-200 bg-transparent hover:bg-slate-950/70 inset-0 flex flex-col justify-center items-center text-white opacity-0 group-hover:opacity-100">
            <HeartIcon className="mb-1 w-6 h-6 fill-white" />
            <div>{item.likes || 0} likes</div>
          </div>

          {/* Image */}
          {item.photos && item.photos.length > 0 ? (
            <img
              src={photoUrl}
              alt="User post"
              className="w-full h-60 object-cover"
            />
          ) : (
            <div className="flex flex-col justify-center items-center h-60 bg-gray-100 text-gray-500">
              <ImageOff className="w-10 h-10 mb-2" />
              <span>No image</span>
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <Layout>
      <div className="flex justify-center">
        <div className="border max-w-3xl w-full rounded-md overflow-hidden shadow-md">
          <h3 className="bg-slate-800 text-white text-center text-lg p-3 font-semibold">
            My Photos
          </h3>

          <div className="p-6">
            {loading ? (
              <div className="text-center text-gray-500">Loading...</div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {renderPost()}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MyPhotos;
