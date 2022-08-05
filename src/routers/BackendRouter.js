import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncBackendComponent } from "../components/AsyncComponent";

const AsyncOverviweInfo = asyncBackendComponent(() =>
  import("../components/personalCenter/OverviewInfo")
);
const AsyncBasicInfo = asyncBackendComponent(() =>
  import("../components/personalCenter/persons/BasicInfo")
);
const AsyncAmendInfo = asyncBackendComponent(() =>
  import("../components/personalCenter/persons/AmendInfo")
);
const AsyncSecuritySetWrap = asyncBackendComponent(() =>
  import("../components/personalCenter/persons/securitySet/SecuritySet")
);
const AsyncAccountPassword = asyncBackendComponent(() =>
  import("../components/personalCenter/persons/securitySet/AccountPassword")
);
const AsyncTelBind = asyncBackendComponent(() =>
  import("../components/personalCenter/persons/securitySet/TelBind")
);
const AsyncEmailBind = asyncBackendComponent(() =>
  import("../components/personalCenter/persons/securitySet/EmailBind")
);
// const AsyncDrawProjectWrap = asyncBackendComponent(() =>
//   import("../components/personalCenter/items/DrawProject")
// );
// const AsyncAnalyseProject = asyncBackendComponent(() =>
//   import("../components/personalCenter/items/AnalyseProject")
// );
// const AsyncProjectData = asyncBackendComponent(() =>
//   import("../components/personalCenter/items/ProjectData")
// );
// const AsyncProjectManage = asyncBackendComponent(() =>
//   import("../components/personalCenter/items/ProjectManage")
// );
const AsyncAnalysisProcess = asyncBackendComponent(() =>
  import("../components/personalCenter/applys/AnalysisProcess")
);
const AsyncDrawTool = asyncBackendComponent(() =>
  import("../components/personalCenter/applys/DrawTool")
);
const AsyncGenecollege = asyncBackendComponent(() =>
  import("../components/personalCenter/applys/Genecollege")
);
const AsyncMail = asyncBackendComponent(() =>
  import("../components/personalCenter/mails/Mail")
);
const AsyncMailDetail = asyncBackendComponent(() =>
  import("../components/personalCenter/mails/MailDetail")
);
const AsyncFeedback = asyncBackendComponent(() =>
  import("../components/personalCenter/mails/Feedback")
);
const AsyncFeedbackList = asyncBackendComponent(() =>
  import("../components/personalCenter/mails/FeedbackList")
);
const AsyncCloudPlot = asyncBackendComponent(() =>
  import("../components/personalCenter/centers/CloudPlot")
);
const AsyncCloudAnalysis = asyncBackendComponent(() =>
  import("../components/personalCenter/centers/CloudAnalysis")
);
const AsyncCloudInstitute = asyncBackendComponent(() =>
  import("../components/personalCenter/centers/CloudInstitute")
);
const AsyncCloudEditor = asyncBackendComponent(() =>
  import("../components/personalCenter/centers/CloudEditor")
);
const AsyncCloudDetails = asyncBackendComponent(() =>
  import("../components/personalCenter/centers/CloudDetails")
);
// const AsyncNewProject = asyncBackendComponent(() =>
//   import("../components/personalCenter/items/NewProject")
// );
const AsyncSourceMaterial = asyncBackendComponent(() =>
  import("../components/personalCenter/source/SourceMaterial")
);
const AsyncEditMaterial = asyncBackendComponent(() =>
  import("../components/personalCenter/source/EditMaterial")
);
const AsyncYunbeiDetail = asyncBackendComponent(() =>
  import("../components/personalCenter/yunbei/YunbeiDetail")
);
const AsyncRechargeDetail = asyncBackendComponent(() =>
  import("../components/personalCenter/yunbei/RechargeDetail")
);
const AsyncRechargeCenter = asyncBackendComponent(() =>
  import("../components/personalCenter/yunbei/RechargeCenter")
);

class BackendRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route
          path="/backend/overviewInfo"
          exact
          component={AsyncOverviweInfo}
        />
        <Route
          path="/backend/personWrap/basicInfo"
          exact
          component={AsyncBasicInfo}
        />
        <Route
          path="/backend/personWrap/amendInfo"
          exact
          component={AsyncAmendInfo}
        />
        <Route
          path="/backend/personWrap/securitySetWrap"
          exact
          component={AsyncSecuritySetWrap}
        />
        <Route
          path="/backend/personWrap/securitySetWrap/accountPassword"
          exact
          component={AsyncAccountPassword}
        />
        <Route
          path="/backend/personWrap/securitySetWrap/telBind"
          exact
          component={AsyncTelBind}
        />
        <Route
          path="/backend/personWrap/securitySetWrap/emailBind"
          exact
          component={AsyncEmailBind}
        />
        {/* <Route
          path="/backend/itemWrap/drawProjectWrap"
          exact
          component={AsyncDrawProjectWrap}
        />
        <Route
          path="/backend/itemWrap/analyseProject"
          exact
          component={AsyncAnalyseProject}
        />
        <Route
          path="/backend/itemWrap/projectData"
          exact
          component={AsyncProjectData}
        />
        <Route
          path="/backend/itemWrap/projectManage"
          exact
          component={AsyncProjectManage}
        />
        <Route
          path="/backend/itemWrap/newproject"
          exact
          component={AsyncNewProject}
        /> */}
        <Route
          path="/backend/applyWrap/analysisProcess"
          exact
          component={AsyncAnalysisProcess}
        />
        <Route
          path="/backend/applyWrap/drawTool"
          exact
          component={AsyncDrawTool}
        />
        <Route
          path="/backend/applyWrap/genecollege"
          exact
          component={AsyncGenecollege}
        />
        <Route path="/backend/mailWrap/mail" exact component={AsyncMail} />
        <Route
          path="/backend/mailWrap/mailDetail"
          exact
          component={AsyncMailDetail}
        />
        <Route
          path="/backend/mailWrap/feedbackList"
          exact
          component={AsyncFeedbackList}
        />
        <Route
          path="/backend/mailWrap/feedback"
          exact
          component={AsyncFeedback}
        />
        <Route
          path="/backend/center/cloudplot"
          exact
          component={AsyncCloudPlot}
        />
        <Route
          path="/backend/center/cloudanalysis"
          exact
          component={AsyncCloudAnalysis}
        />
        <Route
          path="/backend/center/cloudinstitute"
          exact
          component={AsyncCloudInstitute}
        />
        <Route
          path="/backend/center/cloudeditor"
          exact
          component={AsyncCloudEditor}
        />
        <Route
          path="/backend/center/clouddetail"
          exact
          component={AsyncCloudDetails}
        />
        <Route
          path="/backend/source/sourceMaterial"
          exact
          component={AsyncSourceMaterial}
        />
        <Route
          path="/backend/source/editMaterial"
          exact
          component={AsyncEditMaterial}
        />
        <Route
          path="/backend/yunbei/yunbeiDetail"
          exact
          component={AsyncYunbeiDetail}
        />
        <Route
          path="/backend/yunbei/rechargeDetail"
          exact
          component={AsyncRechargeDetail}
        />
        <Route
          path="/backend/yunbei/rechargeCenter"
          exact
          component={AsyncRechargeCenter}
        />
      </Switch>
    );
  }
}

export default BackendRouter;
