import React from "react";
import { Route, Switch, Redirect } from "react-router-dom";
import { asyncProjectMangeComponent } from "../components/AsyncComponent";

const AsyncProjectOverview = asyncProjectMangeComponent(() =>
  import("../components/project/ProjectOverview")
);
const AsyncDrawProject = asyncProjectMangeComponent(() =>
  import("../components/project/DrawProject")
);
const AsyncAnalyseProject = asyncProjectMangeComponent(() =>
  import("../components/project/AnalyseProject")
);
const AsyncProjectDetail = asyncProjectMangeComponent(() =>
  import("../components/project/ProjectDetail")
);
const AsyncProjectDataCloud = asyncProjectMangeComponent(() =>
  import("../components/project/ProjectDataCloud")
);
const AsyncProjectDataAnalysis = asyncProjectMangeComponent(() =>
  import("../components/project/ProjectDataAnalysis")
);
const AsyncNewProject = asyncProjectMangeComponent(() =>
  import("../components/project/NewProject")
);
const AsyncOperateManage = asyncProjectMangeComponent(() =>
  import("../components/project/OperateManage")
);
const AsyncTecManage = asyncProjectMangeComponent(() =>
  import("../components/project/TecManage")
);

class ProjectManage extends React.Component {
  render() {
    return (
      <Switch style={{ height: "100%" }}>
        <Route
          path="/project/overview"
          exact
          component={AsyncProjectOverview}
        />
        <Route
          path="/project/projectList/listCloud"
          exact
          component={AsyncDrawProject}
        />
        <Route
          path="/project/projectList/listAnalysis"
          exact
          component={AsyncAnalyseProject}
        />
        <Route
          path="/project/projectList/detail"
          exact
          component={AsyncProjectDetail}
        />
        <Route
          path="/project/projectList/detail/:type/:project_id"
          exact
          component={AsyncProjectDetail}
        />
        <Route
          path="/project/projectData/dataCloud"
          exact
          component={AsyncProjectDataCloud}
        />
        <Route
          path="/project/projectData/dataAnalysis"
          exact
          component={AsyncProjectDataAnalysis}
        />
        <Route
          path="/project/projectManage/newProject"
          exact
          component={AsyncNewProject}
        />
        <Route
          path="/project/projectManage/operate"
          exact
          component={AsyncOperateManage}
        />
        <Route
          path="/project/projectManage/technique"
          exact
          component={AsyncTecManage}
        />
        {/* <Redirect to="/project/overview" /> */}
      </Switch>
    );
  }
}

export default ProjectManage;
