import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncAnalysisComponent } from "../components/AsyncComponent";

const AsyncWatchHistory = asyncAnalysisComponent(() =>
  import("../components/video/WatchHistory")
);
const AsyncMyCollection = asyncAnalysisComponent(() =>
  import("../components/video/MyCollection")
);
const AsyncVideoMange = asyncAnalysisComponent(() =>
  import("../components/video/VideoMange")
);
const AsyncUploadVideo = asyncAnalysisComponent(() =>
  import("../components/video/UploadVideo")
);

class VideoRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route path="/video/history" exact component={AsyncWatchHistory} />
        <Route path="/video/collection" exact component={AsyncMyCollection} />
        <Route path="/video/upload" exact component={AsyncUploadVideo} />
        <Route path="/video/manage" exact component={AsyncVideoMange} />
      </Switch>
    );
  }
}

export default VideoRouter;
