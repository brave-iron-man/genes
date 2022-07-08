import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";



import {
   TableModal,
   NodeSizeInput,
   SelectComponent,
   TooltipComponent,
   ThemeSetComponent,
   CloudTitleComponent,
   CustomColorComponent,
   SelectInputComponent,
   TableSubmitComponent,
   DownloadMenuComponent,
   ThemeSetRotateComponent,
   PureFileUploadComponent,
   MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";

import { history } from "../../App";          //忘记这个会导致提交失败

export default class CirHeatmap extends Component {
  

   render() {
      
      return (
         <div className="plot">
            <div className="plot-content">
               <div className="plot-content-item1">
                  {/* 绘图标题 */}
                  <CloudTitleComponent
                     helpBool={true}
                     title="分组物种关系circos图"
                     helpTitle="查看帮助"
                     downloadState={true}
                     downloadButton={this.downloadButton}
                  />
               </div>
            </div>

         </div>

      )
   }

}




