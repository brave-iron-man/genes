import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncAnalysisComponent } from "../components/AsyncComponent";

const AsyncWatchHistory = asyncAnalysisComponent(() =>
  import("../components/video/WatchHistory")
);
const AsyncMyCollection = asyncAnalysisComponent(() =>
  import("../components/video/MyCollection")
);
const AsyncVideoManage = asyncAnalysisComponent(() =>
  import("../components/video/VideoManage")
);
const AsyncUploadVideo = asyncAnalysisComponent(() =>
  import("../components/video/UploadVideo")
);
const AsyncNewProject = asyncAnalysisComponent(() =>
  import("../components/video/NewProject")
);
const AsyncEditVideo = asyncAnalysisComponent(() =>
  import("../components/video/EditVideo")
);

class VideoRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route path="/video/history" exact component={AsyncWatchHistory} />
        <Route path="/video/collection" exact component={AsyncMyCollection} />
        <Route path="/video/upload" exact component={AsyncUploadVideo} />
        <Route path="/video/manage" exact component={AsyncVideoManage} />
        <Route path="/video/project" exact component={AsyncNewProject} />
        <Route path="/video/edit" exact component={AsyncEditVideo} />
      </Switch>
    );
  }
}

export default VideoRouter;
