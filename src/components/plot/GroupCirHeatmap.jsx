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

import { history } from "../../App";

export default class CirHeatmap extends Component {
    state = {
        downloadUrl: {},//标题部分 下载..格式


    }
    // 下载
    downloadButton = type => {
        let { downloadUrl } = this.state;
        if (!downloadUrl[type]) {
            message.warning("暂无数据！");
            return;
        }
        location.href = downloadUrl[type].down_url;
    };
    saveArg = () => {
        const {
          downloadUrl,
          
    
          ...other
        } = this.state;
        return {
          ...other,
          // color_name: bpColor[other.color_name],
          violin_nudge_x: Number(other.violin_nudge_x),
          violin_alpha: Number(other.violin_alpha),
          point_width: Number(other.point_width),
          point_size: Number(other.point_size),
          point_alpha: Number(other.point_alpha),
          boxplot_nudge_x: Number(other.boxplot_nudge_x),
          boxplot_alpha: Number(other.boxplot_alpha),
          boxplot_width: Number(other.boxplot_width)
        };
      };
    render() {
        return (
            <div className="plot">
                <div className="plot-content">
                    <div className="plot-content-item1">
                        {/* 绘图标题 */}
                        <CloudTitleComponent
                            helpBool={true}
                            title="分组环形热图"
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


