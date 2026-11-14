---
title: "Experiment 1 (implicit): group ANOVA (z-scored RT)"
output: github_document
---


``` r
options(width = 120)
library(ez)
library(dplyr)
library(tidyr)
library(ggplot2)
library(afex)
library(emmeans)
```


``` r
experiment_folder <- file.path("..", "..")
experiment_name   <- "Experiment 1 (implicit)"

group_folder <- file.path(experiment_folder, "dataset", "group_data")

median_file  <- file.path(group_folder, "group_z_median_long.tsv")
benefit_file <- file.path(group_folder, "group_z_benefit.tsv")
```


``` r
median_zrt <- read.delim(median_file)

median_zrt$sub       <- factor(median_zrt$sub)
median_zrt$group     <- factor(median_zrt$group)
median_zrt$frequency <- factor(median_zrt$frequency)
median_zrt$valid     <- factor(median_zrt$valid)
head(median_zrt)
```

```
##          sub group frequency valid    z_median
## 1 sub-01-old   old        hf     1 -0.25948321
## 2 sub-01-old   old        hf     0 -0.02184493
## 3 sub-01-old   old        lf     1 -0.32619723
## 4 sub-01-old   old        lf     0 -0.03694080
## 5 sub-02-old   old        hf     1 -0.33037937
## 6 sub-02-old   old        hf     0 -0.38892095
```

``` r
anova_result <- ezANOVA(
  data     = median_zrt,
  dv       = z_median,
  wid      = sub,
  within   = .(frequency, valid),
  between  = .(group),
  detailed = TRUE,
  type     = 3
)
```

```
## Warning: Data is unbalanced (unequal N per group). Make sure you specified a well-considered value for the type
## argument to ezANOVA().
```

``` r
anova_result$ANOVA
```

```
##                  Effect DFn DFd        SSn       SSd           F            p p<.05         ges
## 1           (Intercept)   1  43 3.75281473 0.8977983 179.7408597 5.872883e-17     * 0.400595625
## 2                 group   1  43 0.14975111 0.8977983   7.1723212 1.044349e-02     * 0.025975801
## 3             frequency   1  43 1.10549470 2.1148174  22.4777197 2.352493e-05     * 0.164489363
## 5                 valid   1  43 3.51156664 1.8521264  81.5264917 1.742413e-11     * 0.384751677
## 4       group:frequency   1  43 0.34219108 2.1148174   6.9576772 1.157155e-02     * 0.057439057
## 6           group:valid   1  43 0.02204234 1.8521264   0.5117472 4.782500e-01       0.003910078
## 7       frequency:valid   1  43 0.26035098 0.7505304  14.9162409 3.733686e-04     * 0.044310359
## 8 group:frequency:valid   1  43 0.01940892 0.7505304   1.1119915 2.975388e-01       0.003444546
```

# Benefit


``` r
benefit_wide <- read.delim(benefit_file)

benefit <- benefit_wide %>%
  select(sub   = group.subject,
         group = group,
         hf    = hf_benefit_z_median,
         lf    = lf_benefit_z_median) %>%
  pivot_longer(cols = c(hf, lf), names_to = "frequency", values_to = "benefit")

benefit$sub       <- factor(benefit$sub)
benefit$group     <- factor(benefit$group)
benefit$frequency <- factor(benefit$frequency)
head(benefit)
```

```
## # A tibble: 6 × 4
##   sub        group frequency benefit
##   <fct>      <fct> <fct>       <dbl>
## 1 sub-01-old old   hf         0.238 
## 2 sub-01-old old   lf         0.289 
## 3 sub-02-old old   hf        -0.0585
## 4 sub-02-old old   lf         0.181 
## 5 sub-03-old old   hf         0.203 
## 6 sub-03-old old   lf        -0.0550
```


``` r
benefit$frequency <- factor(benefit$frequency, levels = c("hf", "lf"))
benefit_vs_zero <- data.frame()
hf_vs_lf        <- data.frame()
```


``` r
for (g in levels(benefit$group)) {

  one_group <- droplevels(benefit[benefit$group == g, ])

  fit_group <- aov_ez(
    id     = "sub",
    dv     = "benefit",
    data   = one_group,
    within = "frequency",
    type   = 3
  )

  emm_freq <- emmeans(fit_group, ~ frequency, model = "multivariate")

  vs_zero <- as.data.frame(test(emm_freq, null = 0))
  vs_zero$group <- g

  hf_lf <- as.data.frame(contrast(emm_freq, method = "pairwise", adjust = "none"))
  hf_lf$group <- g

  benefit_vs_zero <- rbind(benefit_vs_zero, vs_zero)
  hf_vs_lf <- rbind(hf_vs_lf, hf_lf)
}
```


``` r
benefit_vs_zero$p_fdr <- p.adjust(benefit_vs_zero$p.value, method = "BH")
hf_vs_lf$p_fdr        <- p.adjust(hf_vs_lf$p.value, method = "BH")

# SD = SE * sqrt(n), with n = df + 1
benefit_vs_zero$SD <- benefit_vs_zero$SE * sqrt(benefit_vs_zero$df + 1)
hf_vs_lf$SD        <- hf_vs_lf$SE * sqrt(hf_vs_lf$df + 1)

benefit_vs_zero
```

```
##  frequency emmean     SE df t.ratio p.value group    p_fdr    SD
##  hf         0.356 0.0766 19   4.648  0.0002 old   2.34e-04 0.343
##  lf         0.161 0.0387 19   4.174  0.0005 old   5.15e-04 0.173
##  hf         0.359 0.0502 24   7.152 <0.0001 young 8.63e-07 0.251
##  lf         0.248 0.0386 24   6.419 <0.0001 young 2.45e-06 0.193
```

``` r
hf_vs_lf
```

```
##  contrast estimate     SE df t.ratio p.value group  p_fdr    SD
##  hf - lf     0.195 0.0620 19   3.145  0.0053 old   0.0107 0.277
##  hf - lf     0.111 0.0507 24   2.194  0.0381 young 0.0381 0.254
```
# Effect size (Cohen's d) and 95% CI


``` r
library(effectsize)

effect_vs_zero <- data.frame()
effect_hf_lf   <- data.frame()

for (g in levels(benefit$group)) {

  one_group <- benefit_wide[benefit_wide$group == g, ]

  # benefit vs 0 (one-sample): d = mean / sd
  for (f in c("hf", "lf")) {
    x  <- one_group[[paste0(f, "_benefit_z_median")]]
    tt <- t.test(x, mu = 0)
    d  <- cohens_d(x, mu = 0, ci = 0.95)
    effect_vs_zero <- rbind(effect_vs_zero, data.frame(
      group = g, frequency = f, n = length(x),
      mean = mean(x), ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
      d = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
    ))
  }

  # hf vs lf (paired): d_z = mean(hf - lf) / sd(hf - lf)
  diff <- one_group$hf_benefit_z_median - one_group$lf_benefit_z_median
  tt   <- t.test(diff, mu = 0)
  d    <- cohens_d(diff, mu = 0, ci = 0.95)
  effect_hf_lf <- rbind(effect_hf_lf, data.frame(
    group = g, contrast = "hf - lf", n = length(diff),
    mean_diff = mean(diff), ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
    d_z = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
  ))
}

effect_vs_zero
```

```
##   group frequency  n      mean   ci95_low ci95_high         d d_ci95_low d_ci95_high
## 1   old        hf 20 0.3562519 0.19583407 0.5166697 1.0393547  0.4830675    1.578057
## 2   old        lf 20 0.1613833 0.08046176 0.2423049 0.9333694  0.3967692    1.453029
## 3 young        hf 25 0.3589971 0.25540528 0.4625890 1.4304864  0.8613448    1.984818
## 4 young        lf 25 0.2477181 0.16807308 0.3273631 1.2838595  0.7435170    1.809507
```

``` r
effect_hf_lf
```

```
##   group contrast  n mean_diff    ci95_low ci95_high       d_z d_ci95_low d_ci95_high
## 1   old  hf - lf 20 0.1948686 0.065165734 0.3245714 0.7031558 0.20450963   1.1871056
## 2 young  hf - lf 25 0.1112790 0.006620284 0.2159378 0.4388905 0.02375628   0.8457297
```


``` r
knitr::knit("2_zRT_ANOVA.rmd", "2_zRT_ANOVA.md")
```

```
## 
## 
## processing file: 2_zRT_ANOVA.rmd
```

```
## 1/18                   
## 2/18 [unnamed-chunk-19]
## 3/18                   
## 4/18 [unnamed-chunk-20]
## 5/18                   
## 6/18 [unnamed-chunk-21]
## 7/18                   
## 8/18 [unnamed-chunk-22]
## 9/18                   
## 10/18 [unnamed-chunk-23]
## 11/18                   
## 12/18 [unnamed-chunk-24]
## 13/18                   
## 14/18 [unnamed-chunk-25]
## 15/18                   
## 16/18 [unnamed-chunk-26]
## 17/18                   
## 18/18 [unnamed-chunk-27]
```

```
## output file: 2_zRT_ANOVA.md
```

```
## [1] "2_zRT_ANOVA.md"
```
