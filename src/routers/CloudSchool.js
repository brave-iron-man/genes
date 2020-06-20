import React from "react";
import { Route, Switch, Redirect } from "react-router-dom";
import { asyncAnalysisComponent } from "../components/AsyncComponent";
import { history } from "../App";

const AsyncCloudClassroom = asyncAnalysisComponent(() =>
  import("../components/school/CloudClassroom")
);
const AsyncCloudDoc = asyncAnalysisComponent(() =>
  import("../components/school/CloudDoc")
);
const AsyncCourseDetails = asyncAnalysisComponent(() =>
  import("../components/school/CourseDetails")
);
const AsyncVideoPlay = asyncAnalysisComponent(() =>
  import("../components/school/VideoPlay")
);

class AnalysisRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route path="/cloudClassroom" exact component={AsyncCloudClassroom} />
        <Route
          path="/cloudClassroom/clouddoc"
          exact
          component={AsyncCloudDoc}
        />
        <Route
          path="/cloudClassroom/courseDetails/:type/:subjectname"
          exact
          component={AsyncCourseDetails}
        />
        {/* <Route path="/cloudClassroom/video" exact component={AsyncVideoPlay} /> */}
        <Route
          path="/cloudClassroom/video/:type/:id"
          exact
          component={AsyncVideoPlay}
        />
        {/* <Route
          path="/cloudClassroom/video/:type/:id/:index/:tier"
          exact
          component={AsyncVideoPlay}
        /> */}
        <Redirect to="/cloudClassroom" />
      </Switch>
    );
  }
}

export default AnalysisRouter;
