import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncProjectComponent } from "../components/AsyncComponent";

const AsyncProjectOverview = asyncProjectComponent(() =>
  import("../components/project/ProjectOverview")
);
const AsyncDrawProject = asyncProjectComponent(() =>
  import("../components/project/DrawProject")
);
const AsyncAnalyseProject = asyncProjectComponent(() =>
  import("../components/project/AnalyseProject")
);
const AsyncProjectDetail = asyncProjectComponent(() =>
  import("../components/project/ProjectDetail")
);
const AsyncProjectDataCloud = asyncProjectComponent(() =>
  import("../components/project/ProjectDataCloud")
);
const AsyncProjectDataAnalysis = asyncProjectComponent(() =>
  import("../components/project/ProjectDataAnalysis")
);
const AsyncNewProject = asyncProjectComponent(() =>
  import("../components/project/NewProject")
);
const AsyncOperateManage = asyncProjectComponent(() =>
  import("../components/project/OperateManage")
);
const AsyncTecManage = asyncProjectComponent(() =>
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
      </Switch>
    );
  }
}

export default ProjectManage;
