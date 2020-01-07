import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncAnalysisComponent } from "../components/AsyncComponent";

const AsyncCloudClassroom = asyncAnalysisComponent(() =>
  import("../components/school/CloudClassroom")
);
const AsyncCloudDoc = asyncAnalysisComponent(() =>
  import("../components/school/CloudDoc")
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
      </Switch>
    );
  }
}

export default AnalysisRouter;
